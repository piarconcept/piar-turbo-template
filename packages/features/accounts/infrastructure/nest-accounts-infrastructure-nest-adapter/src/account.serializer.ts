import type { AccountPublic } from '@piar/accounts-repository';
import type { AccountEntity } from '@piar/domain-models';

export function serializeAccount(account: AccountEntity): AccountPublic {
  return {
    id: account.id,
    accountCode: account.accountCode,
    email: account.email,
    role: account.role,
    createdAt: account.createdAt.toISOString(),
    updatedAt: account.updatedAt.toISOString(),
  };
}
