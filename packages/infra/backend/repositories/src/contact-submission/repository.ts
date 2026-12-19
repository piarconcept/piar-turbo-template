import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  isContactStatus,
  ValidationError,
  type ContactSubmissionStatus,
  ContactSubmissionEntity,
  ContactSubmissionPort,
} from '@piar/domain-models';
import { Repository } from 'typeorm';
import { ContactSubmissionFactory } from './factory';
import { ContactSubmissionOrmEntity } from './orm.entity';
import { DynamicQuery, type PaginatedResult } from '@piar/domain-dynamic-form';
import {
  applyAllowedFilters,
  applyAllowedSort,
  applyTextSearch,
  resolveListWindow,
} from '../common/dynamic-query';

@Injectable()
export class ContactSubmissionRepository implements ContactSubmissionPort {
  constructor(
    @InjectRepository(ContactSubmissionOrmEntity)
    private readonly contactRepository: Repository<ContactSubmissionOrmEntity>,
  ) {}

  async list(query: DynamicQuery): Promise<PaginatedResult<ContactSubmissionEntity>> {
    const { skip, limit } = resolveListWindow(query);
    const queryBuilder = this.contactRepository.createQueryBuilder('contactSubmission');

    applyTextSearch(
      queryBuilder,
      'contactSubmission',
      ['name', 'email', 'message', 'source'],
      query.searchQuery,
    );
    applyAllowedFilters(queryBuilder, 'contactSubmission', query.filters, {
      consent: 'consent',
      locale: 'locale',
      source: 'source',
      status: 'status',
    });
    applyAllowedSort(
      queryBuilder,
      'contactSubmission',
      query.sort,
      {
        createdAt: 'createdAt',
        email: 'email',
        name: 'name',
        source: 'source',
        status: 'status',
        updatedAt: 'updatedAt',
      },
      { key: 'createdAt', direction: 'DESC' },
    );

    const [rows, total] = await queryBuilder
      .addOrderBy('contactSubmission.id', 'ASC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      rows: rows.map(ContactSubmissionFactory.toDomain),
      total,
    };
  }

  async getById(id: string): Promise<ContactSubmissionEntity | null> {
    const contact = await this.contactRepository.findOne({ where: { id } });
    return contact ? ContactSubmissionFactory.toDomain(contact) : null;
  }

  async create(submission: ContactSubmissionEntity): Promise<ContactSubmissionEntity> {
    submission.assertNewSubmission();
    const row = ContactSubmissionFactory.fromDomain(submission);
    await this.contactRepository.insert(row);
    return ContactSubmissionFactory.toDomain(row);
  }

  async changeStatus(
    id: string,
    status: ContactSubmissionStatus,
  ): Promise<ContactSubmissionEntity | null> {
    if (!isContactStatus(status)) throw new ValidationError('Invalid submission status');
    const { raw } = await this.contactRepository
      .createQueryBuilder()
      .update()
      .set({ status })
      .where({ id })
      .returning('*')
      .execute();
    return raw[0] ? ContactSubmissionFactory.toDomain(raw[0]) : null;
  }

  async delete(id: string): Promise<boolean> {
    return (await this.contactRepository.delete({ id })).affected === 1;
  }
}
