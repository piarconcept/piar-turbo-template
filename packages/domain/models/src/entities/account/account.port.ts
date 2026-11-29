import type { AccountId } from '../../common/account-id';
import type { BaseListQuery, BasePaginatedResult } from '../base/base.port';
import type { AccountEntity } from './account.entity';
import type { AccountProfilePatch } from './account.props';

export interface AccountPort {
  list(query: BaseListQuery): Promise<BasePaginatedResult<AccountEntity>>;
  getById(id: AccountId): Promise<AccountEntity | null>;
  getByAccountCode(accountCode: string): Promise<AccountEntity | null>;
  getByEmail(email: string): Promise<AccountEntity | null>;
  comparePassword(email: string, password: string): Promise<boolean>;
  /** Assign the first administrator atomically with account creation. */
  create(account: AccountEntity, password?: string): Promise<AccountEntity>;
  /** Apply the patch to the current row and enforce the last-admin rule in the same write. */
  update(id: AccountId, patch: AccountProfilePatch): Promise<AccountEntity | null>;
  /** Return whether the account existed and enforce the last-admin rule in the same write. */
  delete(id: AccountId): Promise<boolean>;
}

export const AccountPort = Symbol('AccountPort');
