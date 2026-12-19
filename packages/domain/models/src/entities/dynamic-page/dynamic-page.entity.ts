import type { z } from 'zod';
import { type dynamicPageSchema, validatePage } from './dynamic-page.rules';
import { BaseEntity, type BaseEntityProps } from '../base/base.entity.js';

type PageContent = z.infer<typeof dynamicPageSchema>;
export type DynamicPageEntityProps = BaseEntityProps & PageContent;
export type DynamicPagePatch = Partial<PageContent>;
export type DynamicPageStatus = NonNullable<PageContent['status']>;
export type DynamicPageHero = PageContent['hero'];
export type DynamicPageHeroAlignment = NonNullable<DynamicPageHero['alignment']>;
export type DynamicPageHeroTheme = NonNullable<DynamicPageHero['theme']>;
export type DynamicPageCTA = NonNullable<DynamicPageHero['primaryCta']>;
export type DynamicPageCtaVariant = NonNullable<DynamicPageCTA['variant']>;
export type DynamicPageMedia = NonNullable<DynamicPageHero['media']>;
export type DynamicPageSection = NonNullable<PageContent['sections']>[number];
export type DynamicPageSectionType = DynamicPageSection['type'];
export type DynamicPageSectionLayout = NonNullable<DynamicPageSection['layout']>;
export type DynamicPageSectionBackground = NonNullable<DynamicPageSection['background']>;
export type DynamicPageItem = NonNullable<DynamicPageSection['items']>[number];
export type DynamicPageSectionGroup = NonNullable<DynamicPageSection['groups']>[number];
export type DynamicPageSeo = NonNullable<PageContent['seo']>;

export class DynamicPageEntity extends BaseEntity implements DynamicPageEntityProps {
  pageCode: string;
  slug: string;
  status?: DynamicPageStatus;
  hero: DynamicPageHero;
  sections?: DynamicPageSection[];
  seo?: DynamicPageSeo;
  isActive?: boolean;
  webPriority?: number;
  showOnPublicWeb?: boolean;
  metadata?: Record<string, unknown>;

  static create(props: DynamicPageEntityProps): DynamicPageEntity {
    return new DynamicPageEntity({
      status: 'draft',
      isActive: true,
      showOnPublicWeb: false,
      ...props,
    });
  }

  withChanges(patch: DynamicPagePatch): DynamicPageEntity {
    return new DynamicPageEntity({
      ...this,
      ...patch,
      id: this.id,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  constructor(props: DynamicPageEntityProps) {
    validatePage(props);
    super(props);
    this.pageCode = props.pageCode;
    this.slug = props.slug;
    this.status = props.status;
    this.hero = props.hero;
    this.sections = props.sections;
    this.seo = props.seo;
    this.isActive = props.isActive;
    this.webPriority = props.webPriority;
    this.showOnPublicWeb = props.showOnPublicWeb;
    this.metadata = props.metadata;
  }
}
