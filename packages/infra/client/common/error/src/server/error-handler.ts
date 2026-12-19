import { ApplicationError } from '@piar/domain-models';
import { serializeApplicationError, serializeHttpError } from '@piar/http-errors';
import { formatErrorForLogging } from '../shared/error-formatter';

export function extractServerError(error: unknown, eventId = crypto.randomUUID()) {
  const { code, statusCode, message, i18nKey } =
    error instanceof ApplicationError
      ? serializeApplicationError(error, eventId)
      : serializeHttpError(500, eventId);
  return { code, statusCode, message, i18nKey, eventId };
}

export function logServerError(error: unknown, eventId = crypto.randomUUID()) {
  console.error('[Server Error]', { eventId, ...formatErrorForLogging(error) });
}
