import type { DynamicQuery, PaginatedResult } from '@piar/domain-dynamic-form';
import type {
  CreateContactSubmissionPayload,
  IContactSubmissionRepository,
  UpdateContactSubmissionPayload,
} from '@piar/contact-configuration';
import { ContactSubmissionEntity, ContactSubmissionPort, NotFoundError } from '@piar/domain-models';
import { randomUUID } from 'crypto';

export class ContactSubmissionRepositoryAdapter implements IContactSubmissionRepository {
  constructor(private readonly contactSubmissionPort: ContactSubmissionPort) {}

  async list(query: DynamicQuery): Promise<PaginatedResult<ContactSubmissionEntity>> {
    return this.contactSubmissionPort.list(query);
  }

  async getById(id: string): Promise<ContactSubmissionEntity | null> {
    return this.contactSubmissionPort.getById(id);
  }

  async create(payload: CreateContactSubmissionPayload): Promise<ContactSubmissionEntity> {
    return this.contactSubmissionPort.create(
      ContactSubmissionEntity.create({ ...payload, id: randomUUID() }),
    );
  }

  async update({ id, status }: UpdateContactSubmissionPayload): Promise<ContactSubmissionEntity> {
    const updated = await this.contactSubmissionPort.changeStatus(id, status);
    if (!updated) throw new NotFoundError('ContactSubmission', id, 'contact_submission_not_found');
    return updated;
  }

  async delete(id: string): Promise<void> {
    if (!(await this.contactSubmissionPort.delete(id)))
      throw new NotFoundError('ContactSubmission', id, 'contact_submission_not_found');
  }
}
