import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const database = process.env.ACCOUNT_TEST_DATABASE_URL;
if (!database && process.env.REQUIRE_POSTGRES_TESTS === 'true') {
  throw new Error('ACCOUNT_TEST_DATABASE_URL is required for the PostgreSQL CI gate.');
}

async function startBff(name, t) {
  const load = createRequire(resolve('apps/api', name + '-bff/package.json'));
  const { NestFactory } = load('@nestjs/core');
  const { ValidationPipe } = load('@nestjs/common');
  const { AppModule } = load('./dist/app.module.js');
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  t.after(() => app.close());
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  await app.listen(0, '127.0.0.1');
  return async (path, status, body, token, method = body ? 'POST' : 'GET') => {
    const response = await fetch((await app.getUrl()) + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    assert.equal(response.status, status, method + ' ' + path + ' returned ' + response.status);
    const text = await response.text();
    assert.doesNotMatch(text, /passwordHash/);
    return text ? JSON.parse(text) : undefined;
  };
}

test(
  'migrated PostgreSQL supports real web and backoffice providers',
  { skip: !database, timeout: 30000 },
  async (t) => {
    const load = createRequire(resolve('packages/infra/backend/common/typeorm/package.json'));
    const { createMigrationSource } = load('./dist/migration-source.js');
    const schema = 'bff_' + randomUUID().replaceAll('-', '');
    const db = createMigrationSource(database, schema);
    await db.initialize();
    try {
      await db.query('CREATE SCHEMA "' + schema + '"');
      await db.runMigrations();
      const url = new URL(database);
      url.searchParams.set('options', '-c search_path=' + schema);
      Object.assign(process.env, {
        DATABASE_URL: url.toString(),
        NODE_ENV: 'production',
        APP_ENV: 'local',
        JWT_SECRET: randomUUID() + randomUUID(),
        WEB_CLIENT_URL: 'https://public.example.test',
        BACKOFFICE_CLIENT_URL: 'https://admin.example.test',
      });
      const web = await startBff('web', t);
      const admin = await startBff('backoffice', t);
      for (const request of [web, admin]) {
        const health = await request('/health/detailed', 200);
        assert.equal(health.status, 'ok');
        assert.ok(health.checks.some((check) => check.status === 'ok'));
      }
      const password = randomUUID();
      const email = 'admin@example.test';
      const regular = await admin('/auth/register', 201, {
        email: 'team@example.test',
        accountCode: 'TEAM',
        password,
      });
      assert.equal(regular.account.role, 'user');
      const result = spawnSync(
        process.execPath,
        ['packages/infra/backend/repositories/dist/account/bootstrap-admin.js'],
        {
          input: password,
          env: { ...process.env, ADMIN_EMAIL: email, ADMIN_ACCOUNT_CODE: 'ADMIN' },
          timeout: 10000,
        },
      );
      assert.equal(result.status, 0, 'deployment-only admin setup failed');
      const { session } = await admin('/auth/login', 200, { email, password, rememberMe: true });
      const { token } = session;
      const refreshed = await admin('/auth/refresh', 200, { refreshToken: session.refreshToken });
      assert.equal(refreshed.account.role, 'admin');
      const list = await admin('/accounts?limit=1', 200, undefined, token);
      assert.equal(list.total, 2);
      assert.equal(list.rows.length, 1);
      const account = regular.account;
      const patch = { expectedUpdatedAt: account.updatedAt, accountCode: 'EDITED' };
      assert.ok(patch.expectedUpdatedAt);
      await admin('/accounts/' + account.id, 200, patch, token, 'PATCH');
      await admin('/accounts/' + account.id, 409, patch, token, 'PATCH');
      const receipt = await web('/contact-submissions', 201, {
        name: 'Test',
        email: 'team@example.test',
        message: 'Hello',
        consent: true,
      });
      assert.deepEqual(receipt, { success: true });
      const contacts = await admin('/contact-submissions', 200, undefined, token);
      assert.equal(contacts.total, 1);
      await admin(
        '/contact-submissions/' + contacts.rows[0].id,
        200,
        { status: 'archived' },
        token,
        'PATCH',
      );
      await web('/dynamic-pages/slug/unavailable', 404);
    } finally {
      await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
      await db.destroy();
    }
  },
);
