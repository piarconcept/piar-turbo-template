import { z } from 'zod';
import {
  dynamicPageSchema,
  isPublicPage,
  NotFoundError,
  type DynamicPagePort,
} from '@piar/domain-models';

const section = dynamicPageSchema.shape.sections.unwrap().element;
const group = section.shape.groups.unwrap().element;
const item = section.shape.items.unwrap().element;
const items = z.array(item.omit({ metadata: true }).strip()).optional();
const groups = z.array(group.omit({ metadata: true }).strip().extend({ items })).optional();

// Only editorial content crosses the public boundary. Strip internal keys at every level.
export const publicPageSchema = dynamicPageSchema
  .pick({ slug: true, hero: true, seo: true })
  .strip()
  .extend({
    sections: z
      .array(section.omit({ metadata: true }).strip().extend({ items, groups }))
      .optional(),
  });
export type PublicPage = z.infer<typeof publicPageSchema>;

export class GetPublicDynamicPageBySlugUseCase {
  constructor(private readonly pages: Pick<DynamicPagePort, 'getPublicBySlug'>) {}

  async execute(slug: string): Promise<PublicPage> {
    const page = await this.pages.getPublicBySlug(slug);
    if (!page || !isPublicPage(page))
      throw new NotFoundError('DynamicPage', slug, 'dynamic_page_not_found');
    return publicPageSchema.parse(page);
  }
}
