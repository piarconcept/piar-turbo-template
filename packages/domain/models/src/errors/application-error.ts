import type { ErrorCode } from './error-codes';

export class ApplicationError extends Error {
  readonly timestamp = new Date().toISOString();

  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details?: Record<string, unknown>,
    readonly reason?: string,
  ) {
    super(message);
    this.name = 'ApplicationError';
  }
}
