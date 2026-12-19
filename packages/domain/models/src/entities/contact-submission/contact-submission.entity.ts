import { ValidationError } from '../../errors';
import { BaseEntity, BaseEntityProps } from '../base/base.entity.js';

export type ContactSubmissionStatus = 'new' | 'archived';

export interface ContactSubmissionEntityProps extends BaseEntityProps {
  name: string;
  email: string;
  message: string;
  consent: boolean;
  lastPages?: string[];
  locale?: string;
  source?: string;
  status?: ContactSubmissionStatus;
  metadata?: Record<string, string>;
}

export class ContactSubmissionEntity extends BaseEntity implements ContactSubmissionEntityProps {
  name: string;
  email: string;
  message: string;
  consent: boolean;
  lastPages?: string[];
  locale?: string;
  source?: string;
  status?: ContactSubmissionStatus;
  metadata?: Record<string, string>;

  static create(props: ContactSubmissionEntityProps): ContactSubmissionEntity {
    const submission = new ContactSubmissionEntity({ ...props, status: 'new' });
    submission.assertNewSubmission();
    return submission;
  }

  assertNewSubmission(): void {
    if (!this.consent || this.status !== 'new') {
      throw new ValidationError('New submissions require consent and an initial status');
    }
  }

  constructor(props: ContactSubmissionEntityProps) {
    // Older rows can predate mandatory consent. They remain readable without changing the record.
    if (
      !props.id ||
      [props.name, props.email, props.message].some(
        (value) => typeof value !== 'string' || !value.trim(),
      ) ||
      [props.createdAt, props.updatedAt].some(
        (date) =>
          date !== undefined && (!(date instanceof Date) || !Number.isFinite(date.getTime())),
      ) ||
      typeof props.consent !== 'boolean' ||
      (props.status !== undefined && !isContactStatus(props.status))
    ) {
      throw new ValidationError('Invalid contact submission');
    }
    super(props);
    this.name = props.name;
    this.email = props.email;
    this.message = props.message;
    this.consent = props.consent;
    this.lastPages = props.lastPages;
    this.locale = props.locale;
    this.source = props.source;
    this.status = props.status;
    this.metadata = props.metadata;
  }
}

export function isContactStatus(status: unknown): status is ContactSubmissionStatus {
  return status === 'new' || status === 'archived';
}
