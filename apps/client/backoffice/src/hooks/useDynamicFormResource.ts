'use client';

import { useMemo } from 'react';
import { submitFormCommand } from '@/lib/submit-form-command';
import { useLatestRequest } from './useLatestRequest';
import { readHttpClientError } from '@piar/infra-client-common-http';
import { backofficeHttp } from '@/lib/backoffice-http';
import { useBackofficeTranslations } from '@/lib/backofficeTranslations';

interface ResourceOptions {
  path: string;
  accessToken?: string;
  baseUrl?: string;
  id?: string;
}

export function useDynamicFormResource<TEntity>({
  path,
  accessToken,
  baseUrl,
  id,
}: ResourceOptions) {
  const { errorMessage } = useBackofficeTranslations();
  const http = useMemo(
    () => (accessToken ? backofficeHttp(accessToken, baseUrl) : undefined),
    [accessToken, baseUrl],
  );
  const endpoint = id ? `${path}/${encodeURIComponent(id)}` : path;

  const request = useMemo(
    () => (id && http ? () => http.get<TEntity>(endpoint) : undefined),
    [id, http, endpoint],
  );
  const { data: entity, loading, error, retry, replace } = useLatestRequest(request);

  function save(command: () => object) {
    return submitFormCommand<TEntity>({
      http,
      endpoint,
      command,
      editing: Boolean(id),
      errorMessage,
      onUpdated: (data) => replace({ data }),
    });
  }

  async function remove() {
    if (!http || !id) return false;
    try {
      await http.delete(endpoint);
      return true;
    } catch (reason) {
      replace({ error: readHttpClientError(reason) });
      return false;
    }
  }

  return { save, remove, loading, error, findById: retry, entity };
}
