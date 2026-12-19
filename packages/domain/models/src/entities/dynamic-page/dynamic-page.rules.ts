import { z } from 'zod';
import { SUPPORTED_LANGUAGES } from '../../common/languages';
import { BusinessRuleViolationError, ValidationError } from '../../errors';
import type { DynamicPageEntityProps } from './dynamic-page.entity';

export const DYNAMIC_PAGE_RULES = {
  pageCode: { minLength: 1, maxLength: 64, pattern: /^[A-Za-z0-9_-]+$/ },
  slug: { minLength: 1, maxLength: 200, pattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  webPriority: { min: 0, max: 1_000_000 },
} as const;

const text = z.string().max(10000);
const key = z.string().min(1).max(128);
const link = z
  .string()
  .max(2048)
  .regex(/^(?:https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i)
  .refine((value) => !/[\\\s]/.test(value));
const translations = z
  .array(z.strictObject({ language: z.enum(SUPPORTED_LANGUAGES), value: text }))
  .max(SUPPORTED_LANGUAGES.length)
  .refine((entries) => new Set(entries.map((entry) => entry.language)).size === entries.length);
const headings = {
  title: translations.optional(),
  subtitle: translations.optional(),
  description: translations.optional(),
};
const cta = z.strictObject({
  label: translations.min(1),
  link,
  variant: z.enum(['primary', 'secondary', 'outline', 'ghost', 'link']).optional(),
  newTab: z.boolean().optional(),
});
const media = z.strictObject({
  imageUrl: link.optional(),
  imageAlt: translations.optional(),
  videoUrl: link.optional(),
  videoPosterUrl: link.optional(),
});
const metadata = z.record(z.string().max(128), z.unknown()).optional();
const block = { key, ...headings, order: z.number().int().optional(), metadata };
const items = z
  .array(
    z.strictObject({
      ...block,
      icon: key.optional(),
      imageUrl: link.optional(),
      link: link.optional(),
      cta: cta.optional(),
      tags: z.array(key).max(100).optional(),
    }),
  )
  .max(100);
const groups = z.array(z.strictObject({ ...block, items: items.optional() })).max(100);
const sections = z
  .array(
    z.strictObject({
      ...block,
      type: z.enum([
        'text',
        'features',
        'stats',
        'steps',
        'cta',
        'faq',
        'testimonials',
        'gallery',
        'cards',
        'links',
        'tags',
        'logos',
        'contact',
        'custom',
      ]),
      cta: cta.optional(),
      media: media.optional(),
      items: items.optional(),
      groups: groups.optional(),
      layout: z.enum(['stack', 'grid', 'list', 'carousel']).optional(),
      background: z.enum(['none', 'light', 'dark', 'accent']).optional(),
    }),
  )
  .max(100);

const { pageCode, slug, webPriority } = DYNAMIC_PAGE_RULES;
export const dynamicPageSchema = z.strictObject({
  pageCode: z.string().min(pageCode.minLength).max(pageCode.maxLength).regex(pageCode.pattern),
  slug: z.string().min(slug.minLength).max(slug.maxLength).regex(slug.pattern),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  hero: z.strictObject({
    ...headings,
    title: translations,
    eyebrow: translations.optional(),
    primaryCta: cta.optional(),
    secondaryCta: cta.optional(),
    media: media.optional(),
    alignment: z.enum(['left', 'center', 'right']).optional(),
    theme: z.enum(['light', 'dark', 'custom']).optional(),
  }),
  sections: sections.optional(),
  seo: z
    .strictObject({
      title: translations.optional(),
      description: translations.optional(),
      imageUrl: link.optional(),
      canonicalUrl: link.optional(),
      noIndex: z.boolean().optional(),
      noFollow: z.boolean().optional(),
    })
    .optional(),
  isActive: z.boolean().optional(),
  webPriority: z.number().int().min(webPriority.min).max(webPriority.max).optional(),
  showOnPublicWeb: z.boolean().optional(),
  metadata,
});

export function validatePage(props: DynamicPageEntityProps): void {
  const { id, createdAt, updatedAt, ...content } = props;
  if (
    !id ||
    !dynamicPageSchema.safeParse(content).success ||
    [createdAt, updatedAt].some(
      (date) => date !== undefined && (!(date instanceof Date) || !Number.isFinite(date.getTime())),
    )
  ) {
    throw new ValidationError('Invalid dynamic page');
  }
  if (props.status === 'published' && !props.hero.title.some((entry) => entry.value.trim())) {
    throw new BusinessRuleViolationError('missing_page_title', 'Published pages require a title');
  }
}

export function isPublicPage(page: DynamicPageEntityProps): boolean {
  return page.status === 'published' && page.isActive === true && page.showOnPublicWeb === true;
}
