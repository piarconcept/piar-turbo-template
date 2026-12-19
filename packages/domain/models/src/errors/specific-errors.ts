import { ApplicationError } from './application-error';
import { ErrorCode } from './error-codes';

/**
 * Authentication errors
 */
export class UnauthorizedError extends ApplicationError {
  constructor(message = 'Unauthorized', details?: Record<string, unknown>, reason?: string) {
    super(ErrorCode.UNAUTHORIZED, message, details, reason);
    this.name = 'UnauthorizedError';
  }
}

export class InvalidCredentialsError extends ApplicationError {
  constructor(message = 'Invalid credentials', details?: Record<string, unknown>, reason?: string) {
    super(ErrorCode.INVALID_CREDENTIALS, message, details, reason);
    this.name = 'InvalidCredentialsError';
  }
}

export class TokenExpiredError extends ApplicationError {
  constructor(message = 'Token expired', details?: Record<string, unknown>, reason?: string) {
    super(ErrorCode.TOKEN_EXPIRED, message, details, reason);
    this.name = 'TokenExpiredError';
  }
}

export class ForbiddenError extends ApplicationError {
  constructor(message = 'Forbidden', details?: Record<string, unknown>, reason?: string) {
    super(ErrorCode.FORBIDDEN, message, details, reason);
    this.name = 'ForbiddenError';
  }
}

/**
 * Resource errors
 */
export class NotFoundError extends ApplicationError {
  constructor(resource: string, identifier?: string | number, reason?: string) {
    const message = identifier
      ? `${resource} with id '${identifier}' not found`
      : `${resource} not found`;
    super(ErrorCode.NOT_FOUND, message, { resource, identifier }, reason);
    this.name = 'NotFoundError';
  }
}

export class ResourceAlreadyExistsError extends ApplicationError {
  constructor(resource: string, identifier?: string | number, reason?: string) {
    const message = identifier
      ? `${resource} with id '${identifier}' already exists`
      : `${resource} already exists`;
    super(ErrorCode.RESOURCE_ALREADY_EXISTS, message, { resource, identifier }, reason);
    this.name = 'ResourceAlreadyExistsError';
  }
}

/**
 * Validation errors
 */
export class ValidationError extends ApplicationError {
  constructor(
    message = 'Validation failed',
    validationErrors?: Record<string, string[]>,
    reason?: string,
  ) {
    super(ErrorCode.VALIDATION_ERROR, message, { validationErrors }, reason);
    this.name = 'ValidationError';
  }
}

/**
 * Business logic errors
 */
export class BusinessRuleViolationError extends ApplicationError {
  constructor(rule: string, message?: string, reason?: string) {
    super(
      ErrorCode.BUSINESS_RULE_VIOLATION,
      message || `Business rule violation: ${rule}`,
      { rule },
      reason,
    );
    this.name = 'BusinessRuleViolationError';
  }
}

/**
 * Server errors
 */
export class InternalServerError extends ApplicationError {
  constructor(
    message = 'Internal server error',
    details?: Record<string, unknown>,
    reason?: string,
  ) {
    super(ErrorCode.INTERNAL_SERVER_ERROR, message, details, reason);
    this.name = 'InternalServerError';
  }
}
