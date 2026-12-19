import { expect, it } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { readListQuery } from '../src/list-query';

const schema = {
  sortKeys: ['name'],
  filters: { active: 'boolean', status: ['new', 'read'] },
} as const;
it('normalizes typed filters and caps collection sizes', () => {
  expect(
    readListQuery(
      { page: '2', limit: '500', sortKey: 'name', filters: '{"active":"false","status":["read"]}' },
      schema,
    ),
  ).toEqual({
    page: 2,
    limit: 100,
    sort: { key: 'name', direction: 'asc' },
    filters: { active: false, status: ['read'] },
  });
});
it.each([
  { sortKey: 'wrong' },
  { searchQuery: ['a', 'b'] },
  { limit: '1.1' },
  { page: '0' },
  { filters: '{' },
  { filters: '{"unknown":1}' },
  { filters: '{"active":1}' },
  { filters: '{"status":"other"}' },
  { filters: '{"toString":true}' },
])('rejects invalid query %o', (query) => {
  expect(() => readListQuery(query, schema)).toThrow(BadRequestException);
});
