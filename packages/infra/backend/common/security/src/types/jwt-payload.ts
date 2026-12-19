import type { AccountId, AccountRole } from '@piar/domain-models';

export interface JwtPayload {
  accountId: AccountId;
  email?: string;
  role: AccountRole;
  tokenType: 'access' | 'refresh';
  iat?: number;
}
