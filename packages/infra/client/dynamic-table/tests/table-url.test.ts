import { expect, it } from 'vitest';
import { buildUrlParams, parseQueryFromUrl } from '../src/table-url';

const defaults = {
  page: 1,
  limit: 10,
  filters: {},
  sort: { key: 'createdAt', direction: 'desc' },
} as const;
it('round trips search, filters, sorting and pagination without mutating defaults', () => {
  const query = {
    page: 7,
    limit: 30,
    filters: { status: 'archived' },
    searchQuery: 'name / test',
    sort: { key: 'pageCode', direction: 'asc' },
  } as const;
  expect(parseQueryFromUrl(buildUrlParams(query, defaults), defaults)).toEqual(query);
  expect(buildUrlParams(defaults, defaults).toString()).toBe('');
  expect(defaults.filters).toEqual({});
});
it('bounds malformed pagination to the API window', () => {
  expect(parseQueryFromUrl(new URLSearchParams('page=-2&limit=1000'), defaults)).toEqual({
    ...defaults,
    limit: 100,
  });
  expect(parseQueryFromUrl(new URLSearchParams('page=3.5&limit=0'), defaults)).toEqual(defaults);
});
