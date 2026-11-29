import type { AccountId, AccountRole } from '@piar/domain-models';

export interface AccountListQuery {
  page: number;
  limit: number;
  searchQuery?: string;
  sort?: { key: string; direction: 'asc' | 'desc' };
  filters?: Record<string, unknown>;
}

export interface AccountPublic {
  id: AccountId;
  accountCode: string;
  email?: string;
  role?: AccountRole;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedAccounts {
  rows: AccountPublic[];
  total: number;
}

export interface UpdateAccountPayload {
  accountCode?: string;
  email?: string | null;
  role?: AccountRole | null;
}

export type { AccountId, AccountRole };
