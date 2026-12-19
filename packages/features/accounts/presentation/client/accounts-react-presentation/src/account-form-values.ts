import type { AccountPublic, UpdateAccountPayload } from '@piar/accounts-repository';
import type { DynamicFormValues } from '@piar/infra-client-dynamic-form';

export function readAccountForm(
  { accountCode, email, role }: DynamicFormValues,
  original: AccountPublic,
): UpdateAccountPayload | undefined {
  const changes: UpdateAccountPayload = {};
  if (typeof accountCode === 'string' && accountCode !== original.accountCode) {
    changes.accountCode = accountCode;
  }
  if (typeof email === 'string' || email === null) {
    const next = email?.trim() || null;
    if (next !== (original.email ?? null)) changes.email = next;
  }
  if ((role === 'admin' || role === 'user') && role !== (original.role ?? 'user')) {
    changes.role = role;
  }
  return Object.keys(changes).length
    ? { ...changes, expectedUpdatedAt: original.updatedAt }
    : undefined;
}
