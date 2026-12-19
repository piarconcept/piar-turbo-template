import type { BaseListQuery, BasePaginatedResult } from '../base/base.port';
import type { DynamicPageEntity, DynamicPagePatch } from './dynamic-page.entity';

export interface DynamicPagePort {
  list(query: BaseListQuery): Promise<BasePaginatedResult<DynamicPageEntity>>;
  getById(id: string): Promise<DynamicPageEntity | null>;
  getByPageCode(pageCode: string): Promise<DynamicPageEntity | null>;
  getBySlug(slug: string): Promise<DynamicPageEntity | null>;
  getPublicBySlug(slug: string): Promise<DynamicPageEntity | null>;
  create(page: DynamicPageEntity): Promise<DynamicPageEntity>;
  update(id: string, patch: DynamicPagePatch): Promise<DynamicPageEntity | null>;
  delete(id: string): Promise<boolean>;
}

export const DynamicPagePort = Symbol('DynamicPagePort');
