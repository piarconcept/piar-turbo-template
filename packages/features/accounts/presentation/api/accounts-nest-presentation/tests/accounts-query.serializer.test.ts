import { expect, it } from 'vitest';
import { readAccountsQuery } from '../src/accounts-query.serializer';

it('reads the backoffice query string and rejects malformed or repeated optional values', () => {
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
  expect(readAccountsQuery({})).toMatchObject({ page: 1, limit: 10 });
  expect(() => readAccountsQuery({ searchQuery: ['x', 'y'] })).toThrow();
  expect(() => readAccountsQuery({ filters: 'broken' })).toThrow();
  expect(() => readAccountsQuery({ filters: '{"role":"invalid"}' })).toThrow();
  expect(() => readAccountsQuery({ sortKey: 'passwordHash' })).toThrow();
});
