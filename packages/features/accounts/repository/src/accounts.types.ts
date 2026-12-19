import type {
  AccountId,
  AccountRole,
  BaseListQuery,
  BasePaginatedResult,
} from '@piar/domain-models';

export type AccountListQuery = BaseListQuery;

export interface AccountPublic {
  id: AccountId;
  accountCode: string;
  email?: string;
  role?: AccountRole;
  createdAt: string;
  updatedAt: string;
}

export type PaginatedAccounts = BasePaginatedResult<AccountPublic>;

export interface UpdateAccountPayload {
  expectedUpdatedAt?: string;
  accountCode?: string;
  email?: string | null;
  role?: AccountRole | null;
}

export type { AccountId, AccountRole };
