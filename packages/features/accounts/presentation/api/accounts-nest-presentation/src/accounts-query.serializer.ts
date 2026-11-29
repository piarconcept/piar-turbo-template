import type { ListAccountsRequest } from '@piar/accounts-use-cases';

export function readAccountsQuery(query: Record<string, unknown>): ListAccountsRequest {
  const { page, limit, searchQuery, sortKey, sortDirection, filters } = query;
  return {
    page: typeof page === 'string' ? Number(page) : 1,
    limit: typeof limit === 'string' ? Number(limit) : 10,
    searchQuery: typeof searchQuery === 'string' ? searchQuery : undefined,
    sort:
      typeof sortKey === 'string' && sortKey
        ? { key: sortKey, direction: sortDirection === 'desc' ? 'desc' : 'asc' }
        : undefined,
    filters: readFilters(filters),
  };
}

function readFilters(filters: unknown): Record<string, unknown> | undefined {
  if (typeof filters !== 'string') return undefined;
  try {
    const parsed: unknown = JSON.parse(filters);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return undefined;
  }
  return undefined;
}
