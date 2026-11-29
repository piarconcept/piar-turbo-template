import { expect, it } from 'vitest';
import { readAccountForm } from '../src/account-form-values';

it('clears a blank email and sends only editable profile fields', () => {
  expect(
    readAccountForm({
      id: 'account-1',
      accountCode: 'PIAR',
      email: ' ',
      role: 'user',
      passwordHash: 'old draft value',
    }),
  ).toEqual({ accountCode: 'PIAR', email: null, role: 'user' });
  expect(readAccountForm({ accountCode: 'PIAR' }).email).toBeUndefined();
});
