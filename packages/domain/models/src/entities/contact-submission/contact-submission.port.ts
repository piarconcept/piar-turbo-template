import type { BaseListQuery, BasePaginatedResult } from '../base/base.port';
import type { ContactSubmissionEntity, ContactSubmissionStatus } from './contact-submission.entity';

export interface ContactSubmissionPort {
  list(query: BaseListQuery): Promise<BasePaginatedResult<ContactSubmissionEntity>>;
  getById(id: string): Promise<ContactSubmissionEntity | null>;
  create(submission: ContactSubmissionEntity): Promise<ContactSubmissionEntity>;
  changeStatus(
    id: string,
    status: ContactSubmissionStatus,
  ): Promise<ContactSubmissionEntity | null>;
  delete(id: string): Promise<boolean>;
}

export const ContactSubmissionPort = Symbol('ContactSubmissionPort');
