import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  ContactSubmissionEntity,
  DynamicPageEntity,
  ResourceAlreadyExistsError,
  ValidationError,
} from '@piar/domain-models';
import { DataSource } from 'typeorm';
import { ContactSubmissionOrmEntity, ContactSubmissionRepository } from '../src/contact-submission';
import { DynamicPageOrmEntity, DynamicPageRepository } from '../src/dynamic-page';

const url = process.env.ACCOUNT_TEST_DATABASE_URL;
const hero = {
  title: [{ language: 'en' as const, value: 'Welcome' }],
  media: { imageUrl: '/welcome.jpg' },
};

describe.skipIf(!url)('Content and contacts on PostgreSQL', () => {
  const schema = 'content_test_' + randomUUID().replaceAll('-', '');
  const db = new DataSource({
    type: 'postgres',
    installExtensions: false,
    uuidExtension: 'pgcrypto',
    url,
    schema,
    entities: [DynamicPageOrmEntity, ContactSubmissionOrmEntity],
  });
  const pages = new DynamicPageRepository(db.getRepository(DynamicPageOrmEntity));
  const contacts = new ContactSubmissionRepository(db.getRepository(ContactSubmissionOrmEntity));

  beforeAll(async () => {
    await db.initialize();
    await db.query('CREATE SCHEMA "' + schema + '"');
    await db.synchronize();
  });

  afterAll(async () => {
    if (!db.isInitialized) return;
    try {
      await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
    } finally {
      await db.destroy();
    }
  });

  it('requires all publication flags and supports historical localized titles without rewriting them', async () => {
    const row = await pages.create(
      DynamicPageEntity.create({ id: randomUUID(), pageCode: 'HOME', slug: 'home', hero }),
    );
    expect(await pages.getPublicBySlug(row.slug)).toBeNull();
    const store = db.getRepository(DynamicPageOrmEntity);
    await store.update(row.id, { status: 'published', isActive: true, showOnPublicWeb: true });
    expect(await pages.getPublicBySlug(row.slug)).toMatchObject({ hero });
    for (const flags of [
      { status: 'draft' },
      { status: 'archived' },
      { status: null },
      { isActive: null },
      { showOnPublicWeb: null },
      { isActive: false },
      { showOnPublicWeb: false },
    ]) {
      await store.update(row.id, {
        status: 'published',
        isActive: true,
        showOnPublicWeb: true,
        ...flags,
      });
      expect(await pages.getPublicBySlug(row.slug)).toBeNull();
    }
    const legacy = { title: { en: 'Legacy title' } };
    await store.update(row.id, { hero: legacy });
    expect(await pages.getById(row.id)).toMatchObject({
      hero: { title: [{ language: 'en', value: 'Legacy title' }] },
    });
    await pages.update(row.id, { webPriority: 20 });
    expect((await store.findOneByOrFail({ id: row.id })).hero).toEqual(legacy);
  });

  it('keeps disjoint patches, enforces uniqueness and never recreates deleted pages', async () => {
    const row = await pages.create(
      DynamicPageEntity.create({ id: randomUUID(), pageCode: 'LEGAL', slug: 'legal', hero }),
    );
    await Promise.all([
      pages.update(row.id, { webPriority: 55 }),
      pages.update(row.id, { status: 'published' }),
    ]);
    expect(await pages.getById(row.id)).toMatchObject({
      webPriority: 55,
      status: 'published',
      hero,
    });
    await expect(
      pages.create(DynamicPageEntity.create({ ...row, id: randomUUID() })),
    ).rejects.toBeInstanceOf(ResourceAlreadyExistsError);
    expect(await pages.delete(row.id)).toBe(true);
    expect(await pages.update(row.id, { slug: 'changed' })).toBeNull();
    expect(await pages.getById(row.id)).toBeNull();
  });

  it('only archives the original submission and never recreates a deleted contact', async () => {
    const input = {
      id: randomUUID(),
      name: 'Sam',
      email: 'sam@example.org',
      message: 'Original',
      consent: true,
    };
    const historical = new ContactSubmissionEntity({ ...input, consent: false, status: 'new' });
    await expect(contacts.create(historical)).rejects.toBeInstanceOf(ValidationError);
    const row = await contacts.create(ContactSubmissionEntity.create(input));
    expect(await contacts.changeStatus(row.id, 'archived')).toMatchObject({
      ...input,
      status: 'archived',
    });
    expect(await contacts.delete(row.id)).toBe(true);
    expect(await contacts.changeStatus(row.id, 'new')).toBeNull();
    expect(await contacts.getById(row.id)).toBeNull();
  });

  it('uses the ID as a stable tiebreaker across filtered result windows', async () => {
    const ids = [randomUUID(), randomUUID(), randomUUID()].sort();
    for (const id of [...ids].reverse()) {
      await pages.create(
        DynamicPageEntity.create({
          id,
          slug: 'tie-' + id,
          pageCode: 'TIE_' + id,
          hero,
          status: 'draft',
        }),
      );
      await contacts.create(
        ContactSubmissionEntity.create({
          id,
          name: 'Tie',
          email: 'tie@example.org',
          message: 'Example',
          consent: true,
        }),
      );
    }
    const query = {
      page: 1,
      limit: 2,
      searchQuery: 'tie',
      sort: { key: 'status', direction: 'desc' as const },
    };
    for (const repository of [pages, contacts]) {
      const first = await repository.list(query);
      const second = await repository.list({ ...query, page: 2 });
      expect(first.total).toBe(3);
      expect(first.rows.map((row) => row.id)).toEqual(ids.slice(0, 2));
      expect(second.rows.map((row) => row.id)).toEqual(ids.slice(2));
    }
  });
});
