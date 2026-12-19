import { randomUUID } from 'node:crypto';
import { it, expect } from 'vitest';
import { createMigrationSource } from '../src/migration-source';
import { AccountOrmEntity } from '@piar/infra-backend-repositories';

const url = process.env.ACCOUNT_TEST_DATABASE_URL;

it.skipIf(!url)(
  'bootstraps fresh databases and adopts compatible data without overwriting it',
  async () => {
    const schema = 'baseline_' + randomUUID().replaceAll('-', '');
    const db = createMigrationSource(url, schema);
    await db.initialize();
    try {
      await db.query('CREATE SCHEMA "' + schema + '"');
      expect(await db.runMigrations()).toHaveLength(1);
      const accounts = db.getRepository(AccountOrmEntity);
      const row = await accounts.save({ accountCode: 'PRESERVE', passwordHash: 'hidden' });
      expect(row.id).toBeTruthy();
      expect(await db.runMigrations()).toHaveLength(0);
      await db.query('DELETE FROM "' + schema + '"."migrations"');
      expect(await db.runMigrations()).toHaveLength(1);
      expect(await accounts.findOneByOrFail({ id: row.id })).not.toHaveProperty('passwordHash');
      await db.query('DELETE FROM "' + schema + '"."migrations"');
      await db.query('ALTER TABLE "' + schema + '"."Account" DROP COLUMN "role"');
      await expect(db.runMigrations()).rejects.toThrow('Incompatible existing column Account.role');
    } finally {
      await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
      await db.destroy();
    }
  },
);

it.skipIf(!url)(
  'adopts the previous TypeORM synchronized schema without changing existing credentials',
  async () => {
    const schema = 'legacy_' + randomUUID().replaceAll('-', '');
    const db = createMigrationSource(url, schema);
    await db.initialize();
    try {
      await db.query('CREATE SCHEMA "' + schema + '"');
      await db.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
      await db.synchronize();
      const accounts = db.getRepository(AccountOrmEntity);
      const old = await accounts.save({
        accountCode: 'LEGACY',
        passwordHash: 'legacy-test-value',
        email: 'legacy@example.test',
      });
      expect(await db.runMigrations()).toHaveLength(1);
      expect(
        await accounts.findOneOrFail({
          where: { id: old.id },
          select: { id: true, passwordHash: true, email: true },
        }),
      ).toMatchObject({
        id: old.id,
        passwordHash: 'legacy-test-value',
        email: 'legacy@example.test',
      });
    } finally {
      await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
      await db.destroy();
    }
  },
);
