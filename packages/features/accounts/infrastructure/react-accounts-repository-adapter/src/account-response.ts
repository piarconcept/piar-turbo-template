import type { AccountPublic } from '@piar/accounts-repository';

export function decodeAccount(value: unknown): AccountPublic {
  if (!value || typeof value !== 'object') throw invalidResponse();
  const { id, accountCode, email, role, createdAt, updatedAt } = value as Partial<AccountPublic>;
  if (
    typeof id !== 'string' ||
    typeof accountCode !== 'string' ||
    (email !== undefined && typeof email !== 'string') ||
    (role !== undefined && role !== 'admin' && role !== 'user') ||
    typeof createdAt !== 'string' ||
    typeof updatedAt !== 'string'
  ) {
    throw invalidResponse();
  }
  return { id, accountCode, email, role, createdAt, updatedAt };
}

export function invalidResponse(): Error {
  return new Error('Invalid accounts API response');
}
