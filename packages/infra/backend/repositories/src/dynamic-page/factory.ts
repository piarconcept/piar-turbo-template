import {
  DynamicPageEntity,
  dynamicPageSchema,
  SUPPORTED_LANGUAGES,
  ValidationError,
} from '@piar/domain-models';
import type { DynamicPageOrmEntity } from './orm.entity';

// Historical editors stored translated fields as a locale dictionary. Convert known
// fields on read only. Keep arbitrary metadata and unrelated content untouched.
const translationFields = new Set([
  'title',
  'subtitle',
  'description',
  'eyebrow',
  'label',
  'imageAlt',
]);

function readEditorialContent(value: unknown, key = ''): unknown {
  if (key === 'metadata' || value == null) return value;
  if (Array.isArray(value)) return value.map((item) => readEditorialContent(item));
  if (typeof value !== 'object') return value;
  const entries = Object.entries(value);
  if (
    translationFields.has(key) &&
    entries.every(([lang]) => SUPPORTED_LANGUAGES.some((language) => language === lang))
  ) {
    return entries.map(([language, text]) => ({ language, value: text }));
  }
  return Object.fromEntries(
    entries.map(([field, item]) => [field, readEditorialContent(item, field)]),
  );
}

export class DynamicPageFactory {
  static toDomain(row: DynamicPageOrmEntity): DynamicPageEntity {
    const { id, createdAt, updatedAt, ...fields } = row;
    const stored = {
      ...fields,
      status: row.status ?? undefined,
      isActive: row.isActive ?? undefined,
      showOnPublicWeb: row.showOnPublicWeb ?? undefined,
      webPriority: row.webPriority ?? undefined,
      metadata: row.metadata ?? undefined,
      sections: row.sections ?? undefined,
      seo: row.seo ?? undefined,
    };
    let content = dynamicPageSchema.safeParse(stored);
    if (!content.success) {
      content = dynamicPageSchema.safeParse({
        ...stored,
        hero: readEditorialContent(row.hero),
        sections: readEditorialContent(stored.sections),
        seo: readEditorialContent(stored.seo),
      });
    }
    if (!content.success || !createdAt || !updatedAt)
      throw new ValidationError('Invalid stored page');
    return new DynamicPageEntity({ id, createdAt, updatedAt, ...content.data });
  }

  static fromDomain(page: DynamicPageEntity): DynamicPageOrmEntity {
    return {
      id: page.id,
      pageCode: page.pageCode,
      slug: page.slug,
      status: page.status ?? null,
      hero: page.hero,
      sections: page.sections ?? null,
      seo: page.seo ?? null,
      isActive: page.isActive ?? null,
      webPriority: page.webPriority ?? null,
      showOnPublicWeb: page.showOnPublicWeb ?? null,
      metadata: page.metadata ?? null,
      createdAt: page.createdAt,
      updatedAt: page.updatedAt,
    };
  }
}
