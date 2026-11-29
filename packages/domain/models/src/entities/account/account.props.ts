import type { AccountId } from '../../common/account-id';
import type { BaseEntityProps } from '../base/base.entity';

export const ACCOUNT_ROLES = ['admin', 'user'] as const;
export type AccountRole = (typeof ACCOUNT_ROLES)[number];

export interface AccountEntityProps extends BaseEntityProps {
  readonly id: AccountId;
  readonly accountCode: string;
  readonly email?: string;
  readonly role?: AccountRole;
}

export interface AccountProfilePatch {
  accountCode?: string;
  email?: string | null;
  role?: AccountRole;
}
