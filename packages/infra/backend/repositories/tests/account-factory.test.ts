import { expect, it } from 'vitest';
import { AccountEntity } from '@piar/domain-models';
import { AccountFactory } from '../src/account/factory';

it('rehydrates nullable legacy columns without carrying credentials into the domain', () => {
  const now = new Date();
  const account = AccountFactory.toDomain({
    id: 'legacy',
    accountCode: 'Legacy Account',
    email: null,
    role: null,
    passwordHash: 'stored-hash',
    createdAt: now,
    updatedAt: now,
  });

  expect(account).toBeInstanceOf(AccountEntity);
  expect(account).toMatchObject({
    id: 'legacy',
    accountCode: 'Legacy Account',
    email: undefined,
    role: undefined,
  });
  expect(account).not.toHaveProperty('passwordHash');
  expect(AccountFactory.fromDomain(account)).toEqual({
    accountCode: 'Legacy Account',
    email: null,
    role: null,
    createdAt: now,
    updatedAt: now,
  });
});
