'use client';

import { useMemo } from 'react';
import type { BackofficeSearchResponse, SearchBackofficeInput } from '@piar/search-configuration';
import { backofficeHttp } from '@/lib/backoffice-http';
import { useLatestRequest } from './useLatestRequest';

interface SearchOptions extends SearchBackofficeInput {
  accessToken?: string;
  baseUrl?: string;
}

export function useBackofficeSearch({
  query,
  locale,
  accessToken,
  baseUrl,
  limitPerCollection = 6,
}: SearchOptions) {
  const normalizedQuery = query.trim();
  const request = useMemo(() => {
    if (!normalizedQuery || !accessToken) return undefined;
    const params = new URLSearchParams({
      q: normalizedQuery,
      limitPerCollection: String(limitPerCollection),
    });
    if (locale) params.set('locale', locale);
    return () =>
      backofficeHttp(accessToken, baseUrl).get<BackofficeSearchResponse>(`/search?${params}`);
  }, [accessToken, baseUrl, normalizedQuery, locale, limitPerCollection]);
  const { data, loading, error, retry } = useLatestRequest(request);
  return {
    data: data ?? { query: normalizedQuery, total: 0, collections: [] },
    loading,
    error: !accessToken && normalizedQuery ? { i18nKey: 'unauthorized' } : error,
    retry,
  };
}
