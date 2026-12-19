import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Module, ValidationPipe, type INestApplication, type ModuleMetadata } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';
import { ContactSubmissionModule, WebContactSubmissionModule } from '@piar/contact-api';
import { DynamicPageModule, WebDynamicPageModule } from '@piar/dynamic-page-api';
import {
  AccountPort,
  ContactSubmissionPort,
  DynamicPageEntity,
  DynamicPagePort,
} from '@piar/domain-models';
import { HealthModule } from '@piar/health-api';
import { GlobalExceptionFilter } from '@piar/infra-backend-common-error';
import { JwtTokenService, SecurityModule } from '@piar/infra-backend-common-security';

const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const userId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const hero = { title: [{ language: 'en' as const, value: 'Welcome' }] };
const page = DynamicPageEntity.create({
  id,
  pageCode: 'HOME',
  slug: 'home',
  status: 'published',
  isActive: true,
  showOnPublicWeb: true,
  hero,
  metadata: { internal: true },
  sections: [{ key: 'a', type: 'text', metadata: { internal: true } }],
});
const contact = { name: 'Sam', email: 'sam@example.org', message: 'Hello', consent: true };
const list = vi.fn(async () => ({ rows: [], total: 0 }));
const pages = {
  list,
  getPublicBySlug: vi.fn().mockResolvedValue(page),
  delete: vi.fn().mockResolvedValue(true),
  update: vi.fn().mockResolvedValue(page),
  create: vi.fn(async (input) => input),
};
const contacts = {
  list,
  create: vi.fn(async (input) => input),
  delete: vi.fn().mockResolvedValue(true),
  changeStatus: vi.fn(async (id: string, status: string) => ({ ...contact, id, status })),
};
const probe = vi.fn().mockResolvedValue([]);
@Module({
  providers: [
    { provide: ContactSubmissionPort, useValue: contacts },
    { provide: DynamicPagePort, useValue: pages },
    {
      provide: AccountPort,
      useValue: {
        getById: async (accountId: string) => ({
          id: accountId,
          role: accountId === id ? 'admin' : 'user',
        }),
      },
    },
  ],
  exports: [ContactSubmissionPort, DynamicPagePort, AccountPort],
})
class TestPorts {}

async function start(imports: ModuleMetadata['imports']): Promise<INestApplication> {
  const module = await Test.createTestingModule({
    imports,
    providers: [{ provide: APP_FILTER, useClass: GlobalExceptionFilter }],
  }).compile();
  const app = module.createNestApplication({ logger: false });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      validationError: { target: false, value: false },
    }),
  );
  await app.listen(0, '127.0.0.1');
  return app;
}

describe('Public and administrative content HTTP boundaries', () => {
  let web: INestApplication;
  let admin: INestApplication;
  let adminToken: string;
  let userToken: string;
  beforeAll(async () => {
    web = await start([
      WebContactSubmissionModule.register([TestPorts]),
      WebDynamicPageModule.register([TestPorts]),
      HealthModule.register({ useFactory: () => probe }),
    ]);
    admin = await start([
      SecurityModule.register({ secret: 'content-suite-local-signing-secret-for-tests' }, [
        TestPorts,
      ]),
      ContactSubmissionModule.register([TestPorts]),
      DynamicPageModule.register([TestPorts]),
    ]);
    const jwt = admin.get(JwtTokenService);
    adminToken = jwt.sign({ tokenType: 'access', role: 'admin', accountId: id });
    userToken = jwt.sign({ tokenType: 'access', role: 'user', accountId: userId });
  });
  afterAll(async () => {
    await Promise.all([web?.close(), admin?.close()]);
  });
  async function request(
    app: INestApplication,
    path: string,
    method = 'GET',
    body?: unknown,
    token?: string,
  ) {
    return fetch((await app.getUrl()) + path, {
      method,
      headers: {
        ...(token ? { authorization: 'Bearer ' + token } : {}),
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  it('only serves published content with public fields, even when the port returns a draft', async () => {
    const path = '/dynamic-pages/slug/home?status=draft&showOnPublicWeb=false';
    const result = await request(web, path);
    expect(result.status).toBe(200);
    expect(await result.json()).toEqual({
      slug: 'home',
      hero,
      sections: [{ key: 'a', type: 'text' }],
    });
    pages.getPublicBySlug.mockResolvedValueOnce({ ...page, status: 'draft' });
    expect((await request(web, path)).status).toBe(404);
    expect(pages.getPublicBySlug).toHaveBeenCalledWith('home');
    expect((await request(web, '/dynamic-pages')).status).toBe(404);
  });

  it('validates contact fields and returns an acknowledgement without contact details', async () => {
    const submit = (payload: unknown) => request(web, '/contact-submissions', 'POST', payload);
    for (const payload of [
      { ...contact, consent: false },
      { ...contact, status: 'archived' },
      { ...contact, metadata: { invalid: 3 } },
    ]) {
      expect((await submit(payload)).status).toBe(400);
    }
    const result = await submit(contact);
    expect(result.status).toBe(201);
    expect(await result.json()).toEqual({ success: true });
    expect(contacts.create).toHaveBeenCalledTimes(1);
    expect(contacts.create).toHaveBeenCalledWith(
      expect.objectContaining({ ...contact, status: 'new' }),
    );
  });

  it('keeps liveness independent of the database and reports readiness failure and recovery', async () => {
    probe.mockRejectedValueOnce(new Error('private database details'));
    expect((await request(web, '/health')).status).toBe(200);
    const failed = await request(web, '/health/detailed');
    expect(failed.status).toBe(503);
    expect(await failed.json()).toEqual({
      status: 'error',
      service: 'health-api',
      timestamp: expect.any(String),
      checks: [{ name: 'database', status: 'error' }],
    });
    expect((await request(web, '/health/detailed')).status).toBe(200);
  });

  it.each(['/contact-submissions', '/dynamic-pages'])(
    'protects and validates %s and returns an empty 204 on delete',
    async (path) => {
      expect((await request(admin, path)).status).toBe(401);
      expect((await request(admin, path, 'GET', undefined, userToken)).status).toBe(403);
      for (const suffix of ['?limit=0', '?filters=invalid', '?sortKey=unknown', '/invalid-id']) {
        expect((await request(admin, path + suffix, 'GET', undefined, adminToken)).status).toBe(
          400,
        );
      }
      expect(
        (await request(admin, path + '?page=2&limit=5', 'GET', undefined, adminToken)).status,
      ).toBe(200);
      expect(list).toHaveBeenCalledWith(expect.objectContaining({ page: 2, limit: 5 }));
      const deleted = await request(admin, path + '/' + id, 'DELETE', undefined, adminToken);
      expect(deleted.status).toBe(204);
      expect(await deleted.text()).toBe('');
    },
  );

  it('limits contact edits to status and page edits to valid supplied fields', async () => {
    const patch = (path: string, body: unknown) =>
      request(admin, path + '/' + id, 'PATCH', body, adminToken);
    expect(
      (await patch('/contact-submissions', { status: 'archived', consent: false })).status,
    ).toBe(400);
    expect((await patch('/contact-submissions', { status: 'archived' })).status).toBe(200);
    expect(contacts.changeStatus).toHaveBeenCalledExactlyOnceWith(id, 'archived');
    expect((await patch('/dynamic-pages', { hero: { title: null } })).status).toBe(400);
    expect((await patch('/dynamic-pages', { webPriority: 15 })).status).toBe(200);
    expect(pages.update.mock.calls).toStrictEqual([[id, { webPriority: 15 }]]);
    expect((await request(admin, '/dynamic-pages/normalize', 'POST', {}, adminToken)).status).toBe(
      404,
    );
  });

  it('documents separate public projections, nested content schemas, readiness and bodyless deletes', () => {
    const webDoc = SwaggerModule.createDocument(web, new DocumentBuilder().build());
    const adminDoc = SwaggerModule.createDocument(
      admin,
      new DocumentBuilder().addBearerAuth(undefined, 'JWT-auth').build(),
    );
    const publicPage = JSON.stringify(webDoc.components?.schemas?.PublicPageResponseDto);
    expect(publicPage).toContain('sections');
    expect(publicPage).not.toContain('metadata');
    expect(webDoc.paths['/health/detailed']?.get?.responses['503']).toBeDefined();
    expect(webDoc.components?.schemas?.ContactReceiptDto).toMatchObject({ required: ['success'] });
    expect(JSON.stringify(adminDoc.components?.schemas?.CreateDynamicPageDto)).toContain(
      'imageAlt',
    );
    for (const path of ['/dynamic-pages/{id}', '/contact-submissions/{id}']) {
      const operation = adminDoc.paths[path]?.delete;
      expect(operation?.security).toEqual([{ 'JWT-auth': [] }]);
      expect(operation?.responses['204']).toBeDefined();
      expect(operation?.responses['204']).not.toHaveProperty('content');
    }
  });
});
