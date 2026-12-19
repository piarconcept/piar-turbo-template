import { ErrorCodeHttpStatus } from '@piar/http-errors';
import { ApplicationError } from '@piar/domain-models';

/**
 * Translation function type (from next-intl or similar)
 */
export type TranslationFunction = (key: string, defaultValue?: string) => string;

/**
 * Format error message for display to user
 * Uses i18nKey if available, otherwise falls back to message
 */
export function formatErrorMessage(
  error: ApplicationError | Error,
  t?: TranslationFunction,
): string {
  if (error instanceof ApplicationError) {
    // Use i18nKey if available and translation function provided
    if (error.reason && t) {
      return t(error.reason, error.message);
    }
    return error.message;
  }

  // Generic error
  return error.message || 'An unexpected error occurred';
}

/**
 * Format error for logging/debugging
 */
export function formatErrorForLogging(error: unknown): Record<string, unknown> {
  return error instanceof ApplicationError &&
    Object.prototype.hasOwnProperty.call(ErrorCodeHttpStatus, error.code)
    ? { code: error.code, statusCode: ErrorCodeHttpStatus[error.code] }
    : { statusCode: 500 };
}

export function getErrorTitle(error: ApplicationError, t?: TranslationFunction): string {
  const statusCode = ErrorCodeHttpStatus[error.code];

  if (t) {
    // Try to get translated title
    const key = `errors.titles.${statusCode}`;
    const translated = t(key);
    if (translated !== key) return translated;
  }

  // Fallback to default titles
  switch (statusCode) {
    case 400:
      return 'Bad Request';
    case 401:
      return 'Unauthorized';
    case 403:
      return 'Forbidden';
    case 404:
      return 'Not Found';
    case 409:
      return 'Conflict';
    case 422:
      return 'Validation Error';
    case 500:
      return 'Server Error';
    default:
      return 'Error';
  }
}
