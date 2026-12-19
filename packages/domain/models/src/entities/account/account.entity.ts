import { BaseEntity } from '../base/base.entity';
import type { AccountEntityProps, AccountProfilePatch, AccountRole } from './account.props';
import { validateAccount } from './account.rules';

export class AccountEntity extends BaseEntity implements AccountEntityProps {
  readonly accountCode: string;
  readonly role?: AccountRole;
  readonly email?: string;

  constructor(props: AccountEntityProps) {
    validateAccount(props);
    super(props);
    this.accountCode = props.accountCode;
    this.role = props.role;
    this.email = props.email;
  }

  withProfile(patch: AccountProfilePatch): AccountEntity {
    return new AccountEntity({
      ...this,
      accountCode: patch.accountCode === undefined ? this.accountCode : patch.accountCode.trim(),
      email: patch.email === undefined ? this.email : patch.email?.trim() || undefined,
      role: patch.role ?? this.role ?? 'user',
      updatedAt: new Date(Math.max(Date.now(), this.updatedAt.getTime() + 1)),
    });
  }
}
