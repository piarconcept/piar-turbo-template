import { ApplicationError, ErrorCode } from '@piar/domain-models';
import { ErrorCodeHttpStatus } from '@piar/http-errors';

export function deserializeHttpError(
  response: Response | { data?: unknown; error?: unknown },
): Error {
  if (response instanceof Response) return new Error('HTTP ' + response.status);
  return deserializeJsonError(response.error ?? response.data);
}

export function deserializeJsonError(json: unknown): Error {
  if (!json || typeof json !== 'object') return new Error('Invalid error format');
  const { code, message, statusCode, timestamp, i18nKey } = json as Record<string, unknown>;
  if (
    typeof code !== 'string' ||
    !Object.prototype.hasOwnProperty.call(ErrorCodeHttpStatus, code) ||
    typeof message !== 'string' ||
    typeof statusCode !== 'number' ||
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599 ||
    typeof timestamp !== 'string' ||
    (i18nKey !== undefined && typeof i18nKey !== 'string')
  )
    return new Error('Invalid error format');
  return new ApplicationError(code as ErrorCode, message, undefined, i18nKey);
}

export function isApplicationError(error: unknown): error is ApplicationError {
  return error instanceof ApplicationError;
}
