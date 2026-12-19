import { ValidationPipe } from '@nestjs/common';
import { expect, it, vi } from 'vitest';
import { DynamicPageEntity, NotFoundError } from '@piar/domain-models';
import { CreateDynamicPageDto, UpdateDynamicPageDto } from '../src/dto';
import { GetPublicDynamicPageBySlugUseCase } from '../src/use-cases';

const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
const hero = {
  title: [{ language: 'en' as const, value: 'Welcome' }],
  media: { imageUrl: '/cover.jpg' },
  theme: 'light' as const,
};
const content = { pageCode: 'abc', slug: 'home', hero, seo: { imageUrl: '/seo.jpg' } };
const edit = (body: unknown) =>
  pipe.transform(body, { type: 'body', metatype: UpdateDynamicPageDto });

it('validates nested structures on both writes and preserves editorial content', async () => {
  await expect(
    pipe.transform(content, { type: 'body', metatype: CreateDynamicPageDto }),
  ).resolves.toMatchObject(content);
  await expect(edit({ hero })).resolves.toMatchObject({ hero });
  for (const body of [
    { hero: null },
    { hero: {} },
    { slug: null },
    { hero: { title: { en: 'Wrong format' } } },
    { hero: { ...hero, theme: 'missing' } },
    { sections: [{ key: 'one', type: 'text', items: [{ key: 'two', title: 3 }] }] },
    { seo: { imageUrl: 'invalid' } },
    { seo: { unknown: true } },
    { metadata: [] },
    { id: 'invalid' },
  ]) {
    await expect(edit(body)).rejects.toHaveProperty('status', 400);
  }
});

it('enforces explicit publication in the application and excludes nested editorial metadata', async () => {
  const meta = { private: 'editorial' };
  const page = new DynamicPageEntity({
    ...content,
    id: 'page',
    status: 'published',
    isActive: true,
    showOnPublicWeb: true,
    metadata: meta,
    sections: [
      {
        key: 'a',
        type: 'text',
        metadata: meta,
        items: [{ key: 'b', metadata: meta }],
        groups: [{ key: 'c', metadata: meta, items: [{ key: 'd', metadata: meta }] }],
      },
    ],
  });
  const getPublicBySlug = vi.fn().mockResolvedValue(page);
  const read = new GetPublicDynamicPageBySlugUseCase({ getPublicBySlug });
  const result = await read.execute('home');
  expect(result).toMatchObject({ hero, seo: content.seo });
  expect(JSON.stringify(result)).not.toContain('metadata');
  expect(result).not.toHaveProperty('id');
  for (const status of ['draft', 'archived', 'published', null]) {
    for (const isActive of [true, false, null]) {
      for (const showOnPublicWeb of [true, false, null]) {
        if (status === 'published' && isActive && showOnPublicWeb) continue;
        getPublicBySlug.mockResolvedValueOnce({ ...page, status, isActive, showOnPublicWeb });
        await expect(read.execute('home')).rejects.toBeInstanceOf(NotFoundError);
      }
    }
  }
});
