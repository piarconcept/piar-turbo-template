'use client';

import { useMemo } from 'react';
import { useDynamicTableQuery } from './useDynamicTableQuery';
import type { DynamicQuery } from '@piar/domain-dynamic-form';
import { createDynamicTableClient } from '@piar/infra-client-dynamic-table';
import { backofficeHttp } from '@/lib/backoffice-http';
import { useLatestRequest } from './useLatestRequest';

export interface UseDynamicTableResourceOptions {
  /** Resource path in BFF, e.g. `/clients` */
  path: string;
  /** Access token used to send the Authorization header */
  accessToken?: string;
  /** Base URL for the Backoffice BFF (optional override) */
  baseUrl?: string;
  /** Default query for the table */
  initialQuery?: DynamicQuery;
}

export function useDynamicTableResource<TEntity>({
  path,
  accessToken,
  baseUrl: baseUrlProp,
  initialQuery,
}: UseDynamicTableResourceOptions) {
  const { query, onQueryChange } = useDynamicTableQuery(initialQuery);
  const request = useMemo(() => {
    if (!accessToken) return undefined;
    const client = createDynamicTableClient<TEntity>(backofficeHttp(accessToken, baseUrlProp), {
      path,
    });
    return () => client.list(query);
  }, [accessToken, baseUrlProp, path, query]);
  const { data, loading, error, retry } = useLatestRequest(request);

  return {
    query,
    onQueryChange,
    rows: (data?.rows ?? []) as Array<Record<string, unknown>>,
    total: data?.total ?? 0,
    loading,
    error,
    refetch: retry,
  };
}
