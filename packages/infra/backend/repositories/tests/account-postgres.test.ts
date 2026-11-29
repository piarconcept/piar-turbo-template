import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AccountEntity } from '@piar/domain-models';
import { DataSource } from 'typeorm';
import { AccountRepository } from '../src/account/repository';
import { AccountOrmEntity } from '../src/account/orm.entity';

const url = process.env.ACCOUNT_TEST_DATABASE_URL;

describe.skipIf(!url)('Account repository on PostgreSQL', () => {
  const schema = `accounts_test_${randomUUID().replaceAll('-', '')}`;
  const connection = new DataSource({
    type: 'postgres',
    url,
    schema,
    entities: [AccountOrmEntity],
  });
  let repository: AccountRepository;

  beforeAll(async () => {
    await connection.initialize();
    await connection.query(`CREATE SCHEMA "${schema}"`);
    await connection.synchronize();
    repository = new AccountRepository(connection.getRepository(AccountOrmEntity));
  });

  afterAll(async () => {
    if (!connection.isInitialized) return;
    try {
      await connection.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    } finally {
      await connection.destroy();
    }
  });

  it('preserves the administrator and credential invariants under concurrent writes', async () => {
    const makeAccount = (accountCode: string) =>
      new AccountEntity({
        id: '',
        accountCode,
        email: `${accountCode.toLowerCase()}@example.test`,
      });
    const created = await Promise.all([
      repository.create(makeAccount('ALPHA'), 'test-password'),
      repository.create(makeAccount('BRAVO')),
    ]);
    expect(created.map((account) => account.role).sort()).toEqual(['admin', 'user']);
    const [first, second] = created;
    expect(await repository.comparePassword('alpha@example.test', 'test-password')).toBe(true);

    await repository.update(created.find((account) => account.role === 'user')!.id, {
      role: 'admin',
    });
    await expect(repository.update(first.id, { email: second.email })).rejects.toHaveProperty(
      'i18nKey',
      'account_email_exists',
    );
    const results = await Promise.allSettled([
      repository.update(first.id, { role: 'user' }),
      repository.delete(second.id),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.find((result) => result.status === 'rejected')).toMatchObject({
      reason: { i18nKey: 'account_last_admin_required' },
    });
    expect(await repository.list({ page: 1, limit: 1, filters: { role: 'admin' } })).toMatchObject({
      rows: [{ role: 'admin' }],
      total: 1,
    });
    const page = await repository.list({
      page: 1,
      limit: 0.5,
      sort: { key: 'constructor', direction: 'desc' },
    });
    expect(page.rows).toHaveLength(1);
    expect(page.rows[0]).not.toHaveProperty('passwordHash');
    expect(await repository.comparePassword('alpha@example.test', 'test-password')).toBe(true);
    await repository.update(first.id, { email: null });
    expect(await repository.getByEmail('alpha@example.test')).toBeNull();
    expect(await repository.getById(first.id)).toHaveProperty('email', undefined);
  });
});
