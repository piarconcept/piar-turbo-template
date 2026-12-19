'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { DynamicQuery } from '@piar/domain-dynamic-form';

import { parseQueryFromUrl, buildUrlParams } from '@piar/infra-client-dynamic-table';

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
