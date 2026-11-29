import { expect, it } from 'vitest';
import { readAccountsQuery } from '../src/accounts-query.serializer';

it('reads the backoffice query string and tolerates malformed or repeated optional values', () => {
  expect(
    readAccountsQuery({
      page: '2',
      limit: '30',
      sortKey: 'email',
      sortDirection: 'desc',
      filters: '{"role":"admin"}',
    }),
  ).toMatchObject({
    page: 2,
    limit: 30,
    sort: { key: 'email', direction: 'desc' },
    filters: { role: 'admin' },
  });
  expect(readAccountsQuery({ searchQuery: ['x', 'y'], filters: 'broken' })).toEqual({
    page: 1,
    limit: 10,
    searchQuery: undefined,
    sort: undefined,
    filters: undefined,
  });
});
