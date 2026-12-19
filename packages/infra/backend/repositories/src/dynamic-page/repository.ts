import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  type DynamicPagePatch,
  ResourceAlreadyExistsError,
  DynamicPageEntity,
  DynamicPagePort,
} from '@piar/domain-models';
import { QueryFailedError, Repository, type QueryDeepPartialEntity } from 'typeorm';
import { DynamicQuery, type PaginatedResult } from '@piar/domain-dynamic-form';
import {
  applyAllowedFilters,
  applyAllowedSort,
  applyTextSearch,
  resolveListWindow,
} from '../common/dynamic-query';
import { DynamicPageFactory } from './factory';
import { DynamicPageOrmEntity } from './orm.entity';

@Injectable()
export class DynamicPageRepository implements DynamicPagePort {
  constructor(
    @InjectRepository(DynamicPageOrmEntity)
    private readonly dynamicPageRepository: Repository<DynamicPageOrmEntity>,
  ) {}

  async list(query: DynamicQuery): Promise<PaginatedResult<DynamicPageEntity>> {
    const { skip, limit } = resolveListWindow(query);
    const queryBuilder = this.dynamicPageRepository.createQueryBuilder('dynamicPage');

    applyTextSearch(queryBuilder, 'dynamicPage', ['pageCode', 'slug', 'status'], query.searchQuery);
    applyAllowedFilters(queryBuilder, 'dynamicPage', query.filters, {
      isActive: 'isActive',
      showOnPublicWeb: 'showOnPublicWeb',
      status: 'status',
    });
    applyAllowedSort(
      queryBuilder,
      'dynamicPage',
      query.sort,
      {
        createdAt: 'createdAt',
        isActive: 'isActive',
        pageCode: 'pageCode',
        showOnPublicWeb: 'showOnPublicWeb',
        slug: 'slug',
        status: 'status',
        updatedAt: 'updatedAt',
        webPriority: 'webPriority',
      },
      { key: 'updatedAt', direction: 'DESC' },
    );

    const [rows, total] = await queryBuilder
      .addOrderBy('dynamicPage.id', 'ASC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      rows: rows.map(DynamicPageFactory.toDomain),
      total,
    };
  }

  async getById(id: string): Promise<DynamicPageEntity | null> {
    const page = await this.dynamicPageRepository.findOne({ where: { id } });
    return page ? DynamicPageFactory.toDomain(page) : null;
  }

  async getByPageCode(pageCode: string): Promise<DynamicPageEntity | null> {
    const page = await this.dynamicPageRepository.findOne({ where: { pageCode } });
    return page ? DynamicPageFactory.toDomain(page) : null;
  }

  async getBySlug(slug: string): Promise<DynamicPageEntity | null> {
    const page = await this.dynamicPageRepository.findOne({ where: { slug } });
    return page ? DynamicPageFactory.toDomain(page) : null;
  }

  async getPublicBySlug(slug: string): Promise<DynamicPageEntity | null> {
    const row = await this.dynamicPageRepository.findOneBy({
      slug,
      status: 'published',
      isActive: true,
      showOnPublicWeb: true,
    });
    return row ? DynamicPageFactory.toDomain(row) : null;
  }

  async create(entity: DynamicPageEntity): Promise<DynamicPageEntity> {
    const row = DynamicPageFactory.fromDomain(entity);
    return this.write(async () => {
      // TypeORM cannot infer deep partials of JSONB columns typed as unknown.
      await this.dynamicPageRepository.insert(row as QueryDeepPartialEntity<DynamicPageOrmEntity>);
      return DynamicPageFactory.toDomain(row);
    });
  }

  async update(id: string, patch: DynamicPagePatch): Promise<DynamicPageEntity | null> {
    return this.write(() =>
      this.dynamicPageRepository.manager.transaction(async (manager) => {
        const pages = manager.getRepository(DynamicPageOrmEntity);
        const current = await pages.findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
        if (!current) return null;
        const page = DynamicPageFactory.toDomain(current).withChanges(patch);
        const validated = DynamicPageFactory.fromDomain(page);
        const changes = Object.fromEntries(
          Object.entries(validated).filter(
            ([field]) =>
              field !== 'id' &&
              field !== 'createdAt' &&
              (field === 'updatedAt' || Object.prototype.hasOwnProperty.call(patch, field)),
          ),
        );
        const { raw } = await pages
          .createQueryBuilder()
          .update()
          .set(changes)
          .where({ id })
          .returning('*')
          .execute();
        return raw[0] ? DynamicPageFactory.toDomain(raw[0]) : null;
      }),
    );
  }

  async delete(id: string): Promise<boolean> {
    return (await this.dynamicPageRepository.delete({ id })).affected === 1;
  }

  private async write<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ResourceAlreadyExistsError('DynamicPage');
      }
      throw error;
    }
  }
}
