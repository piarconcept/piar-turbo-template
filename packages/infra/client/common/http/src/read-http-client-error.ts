import type { HttpClientError } from './http-client';

export function readHttpClientError(error: unknown): HttpClientError {
  const message = error instanceof Error ? error.message : String(error);
  try {
    const parsed = JSON.parse(message) as Partial<HttpClientError> | null;
    if (typeof parsed?.message === 'string' && typeof parsed.i18nKey === 'string') {
      return { ...parsed, message: parsed.message };
    }
  } catch {
    // Plain errors do not use the HTTP client's structured format.
  }
  return { message, i18nKey: 'server_error' };
}
