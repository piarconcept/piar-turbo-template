import type { DynamicQuery } from '@piar/domain-dynamic-form';

function positiveInteger(
  value: string | null,
  fallback: number,
  maximum = Number.MAX_SAFE_INTEGER,
): number {
  if (!value || !/^\d+$/.test(value)) return fallback;
  const integer = Number(value);
  return Number.isSafeInteger(integer) && integer > 0 ? Math.min(integer, maximum) : fallback;
}

/**
 * Parse DynamicQuery from URL search params
 */
export function parseQueryFromUrl(
  searchParams: URLSearchParams,
  defaults: DynamicQuery,
): DynamicQuery {
  const page = searchParams.get('page');
  const limit = searchParams.get('limit');
  const search = searchParams.get('search');
  const sortKey = searchParams.get('sortKey');
  const sortDir = searchParams.get('sortDir');

  const query: DynamicQuery = {
    page: positiveInteger(page, defaults.page),
    limit: positiveInteger(limit, Math.min(defaults.limit, 100), 100),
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
      if (query.filters && /^[a-zA-Z][\w-]*$/.test(filterKey)) {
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
export function buildUrlParams(query: DynamicQuery, defaults: DynamicQuery): URLSearchParams {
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
