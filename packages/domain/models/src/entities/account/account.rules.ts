import { BusinessRuleViolationError } from '../../errors';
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
      'At least one admin account is required',
      'account_last_admin_required',
    );
  }
}
