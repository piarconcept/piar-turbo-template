'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { DynamicQuery } from '@piar/domain-dynamic-form';

/**
 * Parse DynamicQuery from URL search params
 */
function parseQueryFromUrl(searchParams: URLSearchParams, defaults: DynamicQuery): DynamicQuery {
  const page = searchParams.get('page');
  const limit = searchParams.get('limit');
  const search = searchParams.get('search');
  const sortKey = searchParams.get('sortKey');
  const sortDir = searchParams.get('sortDir');

  const query: DynamicQuery = {
    page: page ? parseInt(page, 10) : (defaults.page ?? 1),
    limit: limit ? parseInt(limit, 10) : (defaults.limit ?? 10),
    filters: { ...defaults.filters },
  };

  if (search) {
    query.searchQuery = search;
  }

  if (sortKey && (sortDir === 'asc' || sortDir === 'desc')) {
    query.sort = { key: sortKey, direction: sortDir };
  } else if (defaults.sort) {
    query.sort = defaults.sort;
  }

  // Parse filters from URL (format: filter_<key>=<value>)
  searchParams.forEach((value, key) => {
    if (key.startsWith('filter_')) {
      const filterKey = key.substring(7); // Remove 'filter_' prefix
      if (query.filters) {
        query.filters[filterKey] = value;
      }
    }
  });

  return query;
}

/**
 * Build URL search params from DynamicQuery
 * Only includes non-default values
 */
function buildUrlParams(query: DynamicQuery, defaults: DynamicQuery): URLSearchParams {
  const params = new URLSearchParams();

  // Only add page if different from default
  if (query.page !== defaults.page) {
    params.set('page', query.page.toString());
  }

  // Only add limit if different from default
  if (query.limit !== defaults.limit) {
    params.set('limit', query.limit.toString());
  }

  // Add search if present
  if (query.searchQuery) {
    params.set('search', query.searchQuery);
  }

  // Add sort if present
  if (
    query.sort &&
    (!defaults.sort ||
      query.sort.key !== defaults.sort.key ||
      query.sort.direction !== defaults.sort.direction)
  ) {
    params.set('sortKey', query.sort.key);
    params.set('sortDir', query.sort.direction);
  }

  // Add filters
  if (query.filters) {
    Object.entries(query.filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(`filter_${key}`, String(value));
      }
    });
  }

  return params;
}

export function useDynamicTableQuery(initialQuery?: DynamicQuery) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const defaults: DynamicQuery = useMemo(
    () =>
      initialQuery ?? {
        page: 1,
        limit: 10,
        filters: {},
      },
    [initialQuery],
  );

  // Parse query from URL on mount and when URL changes
  const query = useMemo(() => parseQueryFromUrl(searchParams, defaults), [searchParams, defaults]);

  // Update URL when query changes
  const onQueryChange = useCallback(
    (next: DynamicQuery) => {
      const params = buildUrlParams(next, defaults);
      const paramsString = params.toString();

      // Build new URL with current pathname and new query params
      const newUrl = paramsString ? `${pathname}?${paramsString}` : pathname;

      // Use router.push to update URL without full page reload
      router.push(newUrl, { scroll: false });
    },
    [router, defaults, pathname],
  );

  return { query, onQueryChange };
}
