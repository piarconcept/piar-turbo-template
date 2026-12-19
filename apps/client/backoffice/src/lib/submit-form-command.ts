import { readHttpClientError, type HttpClient } from '@piar/infra-client-common-http';

interface Submission<T> {
  http?: Pick<HttpClient, 'patch' | 'post'>;
  endpoint: string;
  editing: boolean;
  command: () => object;
  onUpdated: (entity: T) => void;
  errorMessage: (error: { i18nKey?: string }) => string;
}

/** Resolve only after a successful write so the editor keeps failed changes available for retry. */
export async function submitFormCommand<T>({
  http,
  endpoint,
  editing,
  command,
  onUpdated,
  errorMessage,
}: Submission<T>) {
  if (!http) throw new Error(errorMessage({ i18nKey: 'unauthorized' }));
  try {
    const payload = command();
    if (!editing) {
      await http.post<T>(endpoint, payload);
    } else if (Object.keys(payload).length) {
      onUpdated(await http.patch<T>(endpoint, payload));
    }
  } catch (reason) {
    throw new Error(errorMessage(readHttpClientError(reason)));
  }
}
