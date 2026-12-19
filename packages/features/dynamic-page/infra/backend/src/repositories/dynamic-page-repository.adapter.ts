import type { DynamicQuery, PaginatedResult } from '@piar/domain-dynamic-form';
import type {
  CreateDynamicPagePayload,
  IDynamicPageRepository,
  UpdateDynamicPagePayload,
} from '@piar/dynamic-page-configuration';
import { DynamicPageEntity, DynamicPagePort, NotFoundError } from '@piar/domain-models';
import { randomUUID } from 'crypto';

export class DynamicPageRepositoryAdapter implements IDynamicPageRepository {
  constructor(private readonly dynamicPagePort: DynamicPagePort) {}

  async list(query: DynamicQuery): Promise<PaginatedResult<DynamicPageEntity>> {
    return this.dynamicPagePort.list(query);
  }

  async getById(id: string): Promise<DynamicPageEntity | null> {
    return this.dynamicPagePort.getById(id);
  }

  async getByPageCode(pageCode: string): Promise<DynamicPageEntity | null> {
    return this.dynamicPagePort.getByPageCode(pageCode);
  }

  async getBySlug(slug: string): Promise<DynamicPageEntity | null> {
    return this.dynamicPagePort.getBySlug(slug);
  }

  async create(payload: CreateDynamicPagePayload): Promise<DynamicPageEntity> {
    return this.dynamicPagePort.create(DynamicPageEntity.create({ ...payload, id: randomUUID() }));
  }

  async update({ id, ...patch }: UpdateDynamicPagePayload): Promise<DynamicPageEntity> {
    const updated = await this.dynamicPagePort.update(id, patch);
    if (!updated) throw new NotFoundError('DynamicPage', id, 'dynamic_page_not_found');
    return updated;
  }

  async delete(id: string): Promise<void> {
    if (!(await this.dynamicPagePort.delete(id)))
      throw new NotFoundError('DynamicPage', id, 'dynamic_page_not_found');
  }
}
