import type { AccountId } from '../../common/account-id';
import type { BaseListQuery, BasePaginatedResult } from '../base/base.port';
import type { AccountEntity } from './account.entity';
import type { AccountProfilePatch } from './account.props';

export interface AccountWriteContext {
  actorId: AccountId;
  expectedUpdatedAt?: Date;
}

export interface AccountPort {
  list(query: BaseListQuery): Promise<BasePaginatedResult<AccountEntity>>;
  getById(id: AccountId): Promise<AccountEntity | null>;
  getByAccountCode(accountCode: string): Promise<AccountEntity | null>;
  getByEmail(email: string): Promise<AccountEntity | null>;
  /** Verify the credential and return the identity from the same row. */
  authenticate(email: string, password: string): Promise<AccountEntity | null>;
  create(
    account: AccountEntity,
    password: string,
    localBootstrap?: boolean,
  ): Promise<AccountEntity>;
  /** Check actor, version and administrator access in the same transaction as the patch. */
  update(
    id: AccountId,
    patch: AccountProfilePatch,
    context: AccountWriteContext,
  ): Promise<AccountEntity | null>;
  delete(id: AccountId, context: AccountWriteContext): Promise<boolean>;
}

export const AccountPort = Symbol('AccountPort');
