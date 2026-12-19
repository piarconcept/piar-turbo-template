import { expect, it, vi } from 'vitest';
import { ReactAccountsRepositoryAdapter } from '../src';

const account = {
  id: 'account-1',
  accountCode: 'PIAR',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

it('uses the current query format and decodes only public fields', async () => {
  const get = vi
    .fn()
    .mockResolvedValue({ rows: [{ ...account, passwordHash: 'discarded' }], total: 12 });
  const repository = new ReactAccountsRepositoryAdapter({ get, patch: vi.fn(), delete: vi.fn() });
  const result = await repository.list({
    page: 2,
    limit: 5,
    searchQuery: 'piar and co',
    sort: { key: 'accountCode', direction: 'desc' },
    filters: { role: 'user' },
  });
  const url = new URL(get.mock.calls[0][0], 'http://localhost');
  expect(url.pathname).toBe('/accounts');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    page: '2',
    limit: '5',
    searchQuery: 'piar and co',
    sortKey: 'accountCode',
    sortDirection: 'desc',
    filters: '{"role":"user"}',
  });
  expect(result).toEqual({ rows: [account], total: 12 });
});

it('encodes account IDs, preserves email clearing, and accepts an empty delete response', async () => {
  const patch = vi.fn().mockResolvedValue(account);
  const remove = vi.fn().mockResolvedValue('');
  const repository = new ReactAccountsRepositoryAdapter({ get: vi.fn(), patch, delete: remove });

  await expect(
    repository.update('test/id', { email: null, expectedUpdatedAt: account.updatedAt }),
  ).resolves.toMatchObject(account);
  expect(patch).toHaveBeenCalledWith('/accounts/test%2Fid', {
    accountCode: undefined,
    email: null,
    role: undefined,
    expectedUpdatedAt: account.updatedAt,
  });
  await expect(repository.delete(account.id)).resolves.toBeUndefined();
  expect(remove).toHaveBeenCalledWith('/accounts/account-1');
});
