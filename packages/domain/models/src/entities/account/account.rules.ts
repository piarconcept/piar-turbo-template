import type { AccountId } from '../../common/account-id';
import { BusinessRuleViolationError, ForbiddenError } from '../../errors';
import { ACCOUNT_ROLES, type AccountEntityProps, type AccountRole } from './account.props';

export function isAccountRole(value: unknown): value is AccountRole {
  return ACCOUNT_ROLES.some((role) => role === value);
}

export function validateAccount({ accountCode, role }: AccountEntityProps): void {
  if (typeof accountCode !== 'string' || !accountCode.trim()) {
    throw new BusinessRuleViolationError(
      'invalid_account_code',
      'Account code is required',
      'account_code_required',
    );
  }

  if (role !== undefined && !isAccountRole(role)) {
    throw new BusinessRuleViolationError(
      'invalid_role',
      'Role must be admin or user',
      'account_invalid_role',
    );
  }
}

/** Call inside the transaction that removes or demotes an administrator. */
export function assertAnotherAdminExists(hasAnotherAdmin: boolean): void {
  if (!hasAnotherAdmin) {
    throw new BusinessRuleViolationError(
      'last_admin',
      'At least one administrator must be able to sign in',
      'account_last_admin_required',
    );
  }
}

export function authorizeAccountWrite(
  actorId: AccountId | undefined,
  targetId: AccountId,
  action: 'delete' | 'update',
  nextRole?: AccountRole | null,
): AccountId {
  if (!actorId) throw new ForbiddenError('Authenticated administrator context is required');
  if (actorId.toLowerCase() === targetId.toLowerCase()) {
    if (action === 'delete') {
      throw new ForbiddenError(
        'You cannot delete your own account',
        undefined,
        'account_cannot_delete_self',
      );
    }
    if (nextRole === 'user') {
      throw new ForbiddenError(
        'Administrators cannot demote their own account',
        undefined,
        'account_cannot_demote_self',
      );
    }
  }
  return actorId.toLowerCase();
}
