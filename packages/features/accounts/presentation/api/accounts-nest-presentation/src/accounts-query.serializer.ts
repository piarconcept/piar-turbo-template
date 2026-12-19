import type { ListAccountsRequest } from '@piar/accounts-use-cases';
import { ACCOUNT_ROLES } from '@piar/domain-models';
import { readListQuery } from '@piar/infra-backend-common-security';

export function readAccountsQuery(query: Record<string, unknown>): ListAccountsRequest {
  return readListQuery(query, {
    sortKeys: ['accountCode', 'email', 'role', 'createdAt', 'updatedAt'],
    filters: { role: [...ACCOUNT_ROLES] },
  });
}
