import { expect, it } from 'vitest';
import { readAccountForm } from '../src/account-form-values';

const original = {
  id: 'account-1',
  accountCode: 'PIAR',
  email: 'a@example.org',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
};

it('only sends changed fields with the version read by the editor', () => {
  expect(
    readAccountForm(
      { ...original, email: ' ', role: 'user', passwordHash: 'old draft value' },
      original,
    ),
  ).toEqual({ email: null, expectedUpdatedAt: original.updatedAt });
  expect(readAccountForm({ accountCode: 'PIAR' }, original)).toBeUndefined();
  expect(readAccountForm({ role: 'admin' }, original)).toEqual({
    role: 'admin',
    expectedUpdatedAt: original.updatedAt,
  });
});
