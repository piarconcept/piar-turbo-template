import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Module, ValidationPipe, type INestApplication } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { minutes, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from '@piar/auth-api';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';
import { AccountsNestPresentationModule } from '@piar/accounts-nest-presentation';
import { AccountEntity, AccountPort, BusinessRuleViolationError } from '@piar/domain-models';
import { GlobalExceptionFilter } from '@piar/infra-backend-common-error';
import { JwtTokenService } from '@piar/infra-backend-common-security';

const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const actorId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const account = new AccountEntity({ id, accountCode: 'PIAR', role: 'admin' });
const userId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const missingId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const actor = new AccountEntity({
  id: actorId,
  accountCode: 'ACTOR',
  role: 'admin',
  email: 'actor@example.test',
});
const regular = new AccountEntity({
  id: userId,
  accountCode: 'USER',
  role: 'user',
  email: 'user@example.test',
});
const rows = new Map([
  [id, account],
  [actorId, actor],
  [userId, regular],
]);
const port = {
  authenticate: vi.fn(async () => actor),
  create: vi.fn(async () => regular),
  list: vi.fn(async () => ({ rows: [account], total: 1 })),
  getById: vi.fn(async (requestedId: string) => rows.get(requestedId) ?? null),
  update: vi.fn(async () => account),
  delete: vi.fn(async () => true),
};

@Module({ providers: [{ provide: AccountPort, useValue: port }], exports: [AccountPort] })
class AccountTestProvider {}

describe('Backoffice Account HTTP integration', () => {
  let app: INestApplication;
  let document: OpenAPIObject;
  let baseUrl: string;
  let adminToken: string;
  let userToken: string;
  let selfToken: string;

  beforeAll(async () => {
    vi.stubEnv('JWT_SECRET', 'accounts-test-secret-used-only-within-this-suite');
    vi.stubEnv('JWT_EXPIRES_IN', '5m');
    vi.stubEnv('JWT_REFRESH_EXPIRES_IN', '1d');
    vi.stubEnv('APP_ENV', 'staging');
    const module = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([
          { name: 'short', ttl: minutes(1), limit: 60 },
          { name: 'long', ttl: minutes(15), limit: 500 },
        ]),
        AuthModule.register([AccountTestProvider]),
        AccountsNestPresentationModule.register([AccountTestProvider]),
      ],
      providers: [
        { provide: APP_GUARD, useClass: ThrottlerGuard },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
      ],
    }).compile();
    app = module.createNestApplication({ logger: false });
    app.useGlobalPipes(
      new ValidationPipe({
        forbidNonWhitelisted: true,
        transform: true,
        whitelist: true,
        validationError: { target: false, value: false },
      }),
    );
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();
    const jwt = app.get(JwtTokenService);
    adminToken = jwt.sign({ accountId: actorId, role: 'admin', tokenType: 'access' });
    userToken = jwt.sign({ accountId: userId, role: 'user', tokenType: 'access' });
    selfToken = jwt.sign({ accountId: id, role: 'admin', tokenType: 'access' });
    document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().addBearerAuth(undefined, 'JWT-auth').build(),
    );
  });

  afterAll(async () => {
    await app?.close();
    vi.unstubAllEnvs();
  });

  function call(path: string, token?: string, method = 'GET', body?: unknown) {
    return fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  it('requires an admin and returns paginated public Account data', async () => {
    expect((await call('/accounts')).status).toBe(401);
    expect((await call('/accounts', userToken)).status).toBe(403);
    const response = await call(
      '/accounts?page=2&limit=5&filters=%7B%22role%22%3A%22admin%22%7D',
      adminToken,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      rows: [
        {
          id,
          accountCode: 'PIAR',
          role: 'admin',
          createdAt: account.createdAt.toISOString(),
          updatedAt: account.updatedAt.toISOString(),
        },
      ],
      total: 1,
    });
    expect(port.list).toHaveBeenCalledWith(
      expect.objectContaining({ page: 2, limit: 5, filters: { role: 'admin' } }),
    );
  });

  it('validates PATCH, prevents self-demotion and self-deletion, and reports missing accounts', async () => {
    const path = `/accounts/${id}`;
    expect(
      (await call(path, adminToken, 'PATCH', { passwordHash: 'should-not-be-accepted' })).status,
    ).toBe(400);
    expect((await call(path, adminToken, 'PATCH', { accountCode: null })).status).toBe(400);
    expect((await call(path, selfToken, 'PATCH', { role: 'user' })).status).toBe(403);
    expect((await call(path, selfToken, 'DELETE')).status).toBe(403);
    expect((await call(`/accounts/${missingId}`, adminToken)).status).toBe(404);
    expect((await call(path, selfToken, 'PATCH', { email: null })).status).toBe(200);
    expect(port.update).toHaveBeenCalledWith(
      id,
      expect.objectContaining({ email: null }),
      expect.objectContaining({ actorId: id }),
    );
  });

  it('reports last-admin violations and returns an empty 204 when deletion succeeds', async () => {
    const path = `/accounts/${id}`;
    port.delete.mockRejectedValueOnce(
      new BusinessRuleViolationError(
        'last_admin',
        'At least one admin account is required',
        'account_last_admin_required',
      ),
    );
    const conflict = await call(path, adminToken, 'DELETE');
    expect(conflict.status).toBe(422);
    expect(await conflict.json()).toMatchObject({ i18nKey: 'account_last_admin_required' });
    const deleted = await call(path, adminToken, 'DELETE');
    expect(deleted.status).toBe(204);
    expect(await deleted.text()).toBe('');
  });

  it('generates Swagger from the real Account routes and DTOs', () => {
    const list = document.paths['/accounts'].get;
    const item = document.paths['/accounts/{id}'];
    expect(list?.security).toEqual([{ 'JWT-auth': [] }]);
    expect(list?.responses['200']).toMatchObject({
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ListAccountsResponseDto' },
        },
      },
    });
    expect(item.patch?.requestBody).toMatchObject({
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/UpdateAccountDto' },
        },
      },
    });
    expect(item.delete?.responses['204']).toEqual({ description: 'Account deleted' });
    expect(document.components?.schemas?.AccountResponseDto).toMatchObject({
      properties: {
        id: { format: 'uuid' },
        createdAt: { format: 'date-time' },
      },
    });
    const schemas = Object.entries(document.components?.schemas ?? {}).filter(
      ([name]) => name.includes('Account') || name.includes('Response'),
    );
    expect(JSON.stringify(schemas)).not.toContain('password');
  });

  it('uses the same verified actor and canonical IDs for both role routes', async () => {
    expect((await call('/accounts/invalid', adminToken)).status).toBe(400);
    expect(
      (await call(`/accounts/${id.toUpperCase()}`, selfToken, 'PATCH', { role: 'user' })).status,
    ).toBe(403);
    expect((await call(`/accounts/${id.toUpperCase()}`, selfToken, 'DELETE')).status).toBe(403);
    expect(
      (await call('/auth/roles', selfToken, 'PATCH', { userId: id.toUpperCase(), role: 'user' }))
        .status,
    ).toBe(403);
    expect(
      (await call('/auth/roles', adminToken, 'PATCH', { userId: 'invalid', role: 'user' })).status,
    ).toBe(400);
    expect(
      (
        await call('/auth/roles', adminToken, 'PATCH', {
          userId: id,
          role: 'user',
          actorAccountId: userId,
        })
      ).status,
    ).toBe(400);
    expect(
      (await call('/auth/roles', adminToken, 'PATCH', { userId: id.toUpperCase(), role: 'user' }))
        .status,
    ).toBe(200);
    expect(port.update).toHaveBeenLastCalledWith(id, { role: 'user' }, { actorId });
    const timestamp = account.updatedAt.toISOString();
    expect(
      (
        await call(`/accounts/${id}`, adminToken, 'PATCH', {
          expectedUpdatedAt: timestamp,
          email: null,
        })
      ).status,
    ).toBe(200);
    expect(port.update).toHaveBeenLastCalledWith(id, expect.objectContaining({ email: null }), {
      actorId,
      expectedUpdatedAt: account.updatedAt,
    });
  });

  it('uses live privileges for existing sessions and rejects disabled accounts', async () => {
    try {
      expect((await call('/accounts', 'invalid')).status).toBe(401);
      rows.set(actorId, actor.withProfile({ role: 'user' }));
      expect((await call('/accounts', adminToken)).status).toBe(403);
      rows.set(userId, regular.withProfile({ role: 'admin' }));
      expect((await call('/accounts', userToken)).status).toBe(200);
      rows.delete(actorId);
      expect((await call('/accounts', adminToken)).status).toBe(401);
    } finally {
      rows.set(actorId, actor);
      rows.set(userId, regular);
    }
  });

  it('matches HTTP and OpenAPI during registration, login, refresh and recovery', async () => {
    const credentials = { email: actor.email, password: 'test-password' };
    const registration = await call('/auth/register', undefined, 'POST', {
      ...credentials,
      accountCode: 'abc',
    });
    expect(registration.status).toBe(201);
    expect(port.create).toHaveBeenLastCalledWith(
      expect.objectContaining({ accountCode: 'abc' }),
      credentials.password,
      false,
    );
    const login = await call('/auth/login', undefined, 'POST', {
      ...credentials,
      rememberMe: true,
    });
    expect(login.status).toBe(200);
    const { session } = await login.json();
    expect(Date.parse(session.expiresAt) - Date.now()).toBeGreaterThan(290000);
    expect(Date.parse(session.expiresAt) - Date.now()).toBeLessThanOrEqual(300000);
    expect((await call('/accounts', session.refreshToken)).status).toBe(401);
    const refresh = (refreshToken: string) =>
      call('/auth/refresh', undefined, 'POST', { refreshToken });
    expect((await refresh(session.token)).status).toBe(401);
    try {
      rows.set(actorId, actor.withProfile({ role: 'user', email: 'changed@example.test' }));
      const renewed = await refresh(session.refreshToken);
      expect(renewed.status).toBe(200);
      expect(await renewed.json()).toMatchObject({
        account: { id: actorId, role: 'user', email: 'changed@example.test' },
        token: expect.any(String),
      });
      rows.delete(actorId);
      expect((await refresh(session.refreshToken)).status).toBe(401);
    } finally {
      rows.set(actorId, actor);
    }
    expect(
      (await call('/auth/forgot-password', undefined, 'POST', { email: actor.email })).status,
    ).toBe(200);
    for (const [route, status, type] of [
      ['register', '201', 'AuthAccountResponseDto'],
      ['login', '200', 'LoginResponseDto'],
      ['refresh', '200', 'RefreshSessionResponseDto'],
      ['forgot-password', '200', 'ForgotPasswordResponseDto'],
    ]) {
      expect(document.paths[`/auth/${route}`].post?.responses[status]).toMatchObject({
        content: { 'application/json': { schema: { $ref: `#/components/schemas/${type}` } } },
      });
    }
  });

  it('throttles one identity behind a shared origin without exhausting another identity', async () => {
    const login = (email: string) =>
      call('/auth/login', undefined, 'POST', { email, password: 'test-password' });
    for (let i = 0; i < 5; i++) expect((await login('first@example.test')).status).toBe(200);
    expect((await login('FIRST@example.test')).status).toBe(429);
    expect((await login('other@example.test')).status).toBe(200);
  });
});
