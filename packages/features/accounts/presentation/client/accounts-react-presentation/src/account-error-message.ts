import type { HttpClientError } from '@piar/infra-client-common-http';

export function accountErrorMessage(error: HttpClientError, translate: (key: string) => string) {
  const key = `common.${error.i18nKey ?? 'server_error'}`;
  const localized = translate(key);
  return localized === key ? error.message : localized;
}
