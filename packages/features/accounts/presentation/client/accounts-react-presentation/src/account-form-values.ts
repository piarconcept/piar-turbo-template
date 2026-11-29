import type { UpdateAccountPayload } from '@piar/accounts-repository';
import type { DynamicFormValues } from '@piar/infra-client-dynamic-form';

export function readAccountForm({
  accountCode,
  email,
  role,
}: DynamicFormValues): UpdateAccountPayload {
  return {
    accountCode: typeof accountCode === 'string' ? accountCode : undefined,
    email: typeof email === 'string' ? email.trim() || null : email === null ? null : undefined,
    role: role === 'admin' || role === 'user' ? role : undefined,
  };
}
