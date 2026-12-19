import { ContactSubmissionEntity, isContactStatus, ValidationError } from '@piar/domain-models';
import type { ContactSubmissionOrmEntity } from './orm.entity';

export class ContactSubmissionFactory {
  static toDomain(row: ContactSubmissionOrmEntity): ContactSubmissionEntity {
    if (!isContactStatus(row.status) || !row.createdAt || !row.updatedAt) {
      throw new ValidationError('Invalid stored contact submission');
    }
    return new ContactSubmissionEntity({
      id: row.id,
      name: row.name,
      email: row.email,
      message: row.message,
      consent: row.consent,
      lastPages: row.lastPages ?? undefined,
      locale: row.locale ?? undefined,
      source: row.source ?? undefined,
      status: row.status,
      metadata: row.metadata ?? undefined,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  static fromDomain(submission: ContactSubmissionEntity): ContactSubmissionOrmEntity {
    return {
      id: submission.id,
      name: submission.name,
      email: submission.email,
      message: submission.message,
      consent: submission.consent,
      lastPages: submission.lastPages ?? null,
      locale: submission.locale ?? null,
      source: submission.source ?? null,
      status: submission.status ?? 'new',
      metadata: submission.metadata ?? null,
      createdAt: submission.createdAt,
      updatedAt: submission.updatedAt,
    };
  }
}
