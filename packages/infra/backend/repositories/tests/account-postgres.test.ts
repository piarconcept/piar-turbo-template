import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AccountEntity } from '@piar/domain-models';
import { DataSource } from 'typeorm';
import { AccountRepository } from '../src/account/repository';
import { AccountOrmEntity } from '../src/account/orm.entity';

const url = process.env.ACCOUNT_TEST_DATABASE_URL;
const makeAccount = (accountCode: string) =>
  new AccountEntity({
    id: '',
    accountCode,
    email: `${accountCode.toLowerCase()}@example.test`,
  });

describe.skipIf(!url)('Account repository on PostgreSQL', () => {
  const schema = `accounts_test_${randomUUID().replaceAll('-', '')}`;
  const connection = new DataSource({
    type: 'postgres',
    installExtensions: false,
    uuidExtension: 'pgcrypto',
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

  beforeEach(async () => {
    await connection.getRepository(AccountOrmEntity).clear();
  });

  afterAll(async () => {
    if (!connection.isInitialized) return;
    try {
      await connection.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    } finally {
      await connection.destroy();
    }
  });

  it('keeps registration unprivileged by default and serializes deployment provisioning', async () => {
    const regular = await repository.create(makeAccount('PUBLIC'), 'test-password');
    expect(regular.role).toBe('user');
    const attempts = await Promise.allSettled([
      repository.bootstrapAdmin(makeAccount('ALPHA'), 'test-password'),
      repository.bootstrapAdmin(makeAccount('BRAVO'), 'test-password'),
    ]);
    expect(attempts.filter(({ status }) => status === 'fulfilled')).toHaveLength(1);
    expect(attempts.find(({ status }) => status === 'rejected')).toMatchObject({
      reason: { code: 'FORBIDDEN' },
    });
    expect(await repository.list({ page: 1, limit: 1, filters: { role: 'admin' } })).toMatchObject({
      rows: [{ role: 'admin' }],
      total: 1,
    });
  });

  it('preserves the administrator and credential invariants under concurrent writes', async () => {
    const created = await Promise.all([
      repository.create(makeAccount('ALPHA'), 'test-password', true),
      repository.create(makeAccount('BRAVO'), 'other-password', true),
    ]);
    expect(created.map((account) => account.role).sort()).toEqual(['admin', 'user']);
    const [first, second] = created;
    const [initialAdmin, initialUser] = first.role === 'admin' ? [first, second] : [second, first];
    const context = { actorId: initialAdmin.id };
    expect(await repository.authenticate('alpha@example.test', 'test-password')).toHaveProperty(
      'id',
      first.id,
    );
    await repository.update(initialUser.id, { role: 'admin' }, context);
    await expect(
      repository.update(first.id, { email: second.email }, context),
    ).rejects.toHaveProperty('reason', 'account_email_exists');

    // A legacy administrator with no sign-in credentials cannot satisfy the invariant.
    const orm = connection.getRepository(AccountOrmEntity);
    const legacy = await orm.save(
      orm.create({ accountCode: 'LEGACY', role: 'admin', email: null, passwordHash: null }),
    );
    const legacyContext = { actorId: legacy.id };
    const results = await Promise.allSettled([
      repository.update(first.id, { role: 'user' }, legacyContext),
      repository.delete(second.id, legacyContext),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.find((result) => result.status === 'rejected')).toMatchObject({
      reason: { reason: 'account_last_admin_required' },
    });
    await orm.delete(legacy.id);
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
    expect(await repository.authenticate('alpha@example.test', 'test-password')).toHaveProperty(
      'id',
      first.id,
    );
  });

  it('rolls back loss of the last usable login and still allows other nullable emails', async () => {
    const admin = await repository.bootstrapAdmin(makeAccount('ADMIN'), 'admin-password');
    const context = { actorId: admin.id };
    const regular = await repository.create(makeAccount('ALPHA'), 'test-password');
    await expect(repository.update(admin.id, { role: 'user' }, context)).rejects.toHaveProperty(
      'reason',
      'account_cannot_demote_self',
    );
    await expect(repository.delete(admin.id, context)).rejects.toHaveProperty(
      'reason',
      'account_cannot_delete_self',
    );
    const orm = connection.getRepository(AccountOrmEntity);
    await orm.save(
      orm.create({
        accountCode: 'UNUSABLE',
        email: 'legacy@example.test',
        role: 'admin',
        passwordHash: '$2b$00$' + 'a'.repeat(53),
      }),
    );
    await expect(repository.update(admin.id, { email: null }, context)).rejects.toHaveProperty(
      'reason',
      'account_last_admin_required',
    );
    expect(await repository.authenticate('admin@example.test', 'admin-password')).toMatchObject({
      id: admin.id,
    });
    await repository.update(regular.id, { email: null }, context);
    expect(await repository.getByEmail('alpha@example.test')).toBeNull();
    expect(await repository.getById(regular.id)).toHaveProperty('email', undefined);
  });

  it('protects against stale edits and revoked actors while preserving unrelated patches', async () => {
    const admin = await repository.bootstrapAdmin(makeAccount('ADMIN'), 'admin-password');
    const regular = await repository.create(makeAccount('ALPHA'), 'test-password');
    const context = { actorId: admin.id };
    await repository.update(regular.id, { role: 'admin' }, context);
    await expect(
      repository.update(
        regular.id,
        { role: 'user' },
        { ...context, expectedUpdatedAt: regular.updatedAt },
      ),
    ).rejects.toHaveProperty('code', 'CONFLICT');
    const updated = await repository.update(regular.id, { email: 'new@example.test' }, context);
    expect(updated).toMatchObject({ role: 'admin', email: 'new@example.test' });
    await repository.update(regular.id, { role: 'user' }, context);
    await expect(repository.delete(admin.id, { actorId: regular.id })).rejects.toHaveProperty(
      'code',
      'FORBIDDEN',
    );
  });

  it('binds sign-in to the same identity while an email changes owners', async () => {
    const admin = await repository.bootstrapAdmin(makeAccount('ADMIN'), 'admin-password');
    const context = { actorId: admin.id };
    const a = await repository.create(makeAccount('ALPHA'), 'first-password');
    const b = await repository.create(makeAccount('BRAVO'), 'second-password');
    const pending = repository.authenticate('alpha@example.test', 'first-password');
    await repository.update(a.id, { email: null }, context);
    await repository.update(b.id, { email: a.email }, context);
    const result = await pending;
    if (result) expect(result.id).toBe(a.id);
    expect(await repository.authenticate('alpha@example.test', 'first-password')).toBeNull();
    const account = await repository.authenticate('alpha@example.test', 'second-password');
    expect(account).toMatchObject({ id: b.id });
    expect(account).not.toHaveProperty('passwordHash');
  });
});
