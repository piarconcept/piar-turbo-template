import { BadRequestException } from '@nestjs/common';
import type { BaseFilters, BaseListQuery } from '@piar/domain-models';

type FilterRule = 'boolean' | 'string' | readonly string[];
interface ListSchema {
  sortKeys: readonly string[];
  filters: Record<string, FilterRule>;
}

function positiveInteger(value: unknown, fallback: number): number {
  if (value === undefined) return fallback;
  if (
    typeof value !== 'string' ||
    !/^[1-9]\d*$/.test(value) ||
    !Number.isSafeInteger(Number(value))
  ) {
    throw new BadRequestException();
  }
  return Number(value);
}

function readValue(value: unknown, rule: FilterRule): string | boolean {
  if (rule === 'boolean') {
    if (value === true || value === 'true') return true;
    if (value === false || value === 'false') return false;
  } else if (
    typeof value === 'string' &&
    value.trim() &&
    value.length <= 256 &&
    (rule === 'string' || rule.includes(value))
  )
    return value;
  throw new BadRequestException();
}

function readFilters(raw: unknown, schema: ListSchema): BaseFilters | undefined {
  if (raw === undefined) return undefined;
  if (typeof raw !== 'string' || raw.length > 4096) throw new BadRequestException();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new BadRequestException();
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
    throw new BadRequestException();
  const result: BaseFilters = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (!Object.prototype.hasOwnProperty.call(schema.filters, key)) throw new BadRequestException();
    const rule = schema.filters[key];
    if (!rule || (Array.isArray(value) && (!value.length || value.length > 50)))
      throw new BadRequestException();
    result[key] = Array.isArray(value)
      ? value.map((item) => readValue(item, rule))
      : readValue(value, rule);
  }
  return result;
}

export function readListQuery(query: Record<string, unknown>, schema: ListSchema): BaseListQuery {
  const { searchQuery, sortKey, sortDirection = 'asc' } = query;
  if (searchQuery !== undefined && (typeof searchQuery !== 'string' || searchQuery.length > 256))
    throw new BadRequestException();
  if (sortKey !== undefined && (typeof sortKey !== 'string' || !schema.sortKeys.includes(sortKey)))
    throw new BadRequestException();
  if (sortDirection !== 'asc' && sortDirection !== 'desc') throw new BadRequestException();
  return {
    page: positiveInteger(query.page, 1),
    limit: Math.min(positiveInteger(query.limit, 10), 100),
    searchQuery: searchQuery?.trim() || undefined,
    sort: sortKey ? { key: sortKey, direction: sortDirection } : undefined,
    filters: readFilters(query.filters, schema),
  };
}
