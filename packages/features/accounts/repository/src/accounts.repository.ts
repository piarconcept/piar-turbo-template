import type {
  AccountId,
  AccountListQuery,
  AccountPublic,
  PaginatedAccounts,
  UpdateAccountPayload,
} from './accounts.types';

export interface AccountsRepository {
  list(query: AccountListQuery): Promise<PaginatedAccounts>;
  getById(id: AccountId): Promise<AccountPublic>;
  update(id: AccountId, payload: UpdateAccountPayload): Promise<AccountPublic>;
  delete(id: AccountId): Promise<void>;
}

export const ACCOUNTS_REPOSITORY = Symbol('AccountsRepository');
