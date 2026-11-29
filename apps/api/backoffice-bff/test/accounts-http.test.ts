import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Module, ValidationPipe, type INestApplication } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';
import { AccountsNestPresentationModule } from '@piar/accounts-nest-presentation';
import { AccountEntity, AccountPort, BusinessRuleViolationError } from '@piar/domain-models';
import { GlobalExceptionFilter } from '@piar/infra-backend-common-error';
import { JwtTokenService, SecurityModule } from '@piar/infra-backend-common-security';

const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const actorId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const account = new AccountEntity({ id, accountCode: 'PIAR', role: 'admin' });
const port = {
  list: vi.fn(async () => ({ rows: [account], total: 1 })),
  getById: vi.fn(async (requestedId: string) => (requestedId === id ? account : null)),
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
    const module = await Test.createTestingModule({
      imports: [
        SecurityModule.register({ secret: 'accounts-test-secret-used-only-within-this-suite' }),
        AccountsNestPresentationModule.register([AccountTestProvider]),
      ],
      providers: [{ provide: APP_FILTER, useClass: GlobalExceptionFilter }],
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
    userToken = jwt.sign({ accountId: actorId, role: 'user', tokenType: 'access' });
    selfToken = jwt.sign({ accountId: id, role: 'admin', tokenType: 'access' });
    document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().addBearerAuth(undefined, 'JWT-auth').build(),
    );
  });

  afterAll(async () => {
    await app?.close();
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
    expect((await call(`/accounts/${actorId}`, adminToken)).status).toBe(404);
    expect((await call(path, selfToken, 'PATCH', { email: null })).status).toBe(200);
    expect(port.update).toHaveBeenCalledWith(id, expect.objectContaining({ email: null }));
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
    const list = document.paths['/accounts'].get!;
    const item = document.paths['/accounts/{id}'];
    expect(list.security).toEqual([{ 'JWT-auth': [] }]);
    expect(list.responses['200']).toMatchObject({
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
    expect(JSON.stringify(document.components?.schemas)).not.toContain('password');
  });
});
