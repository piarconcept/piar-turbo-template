import type {
  AccountId,
  AccountListQuery,
  AccountsRepository,
  PaginatedAccounts,
  UpdateAccountPayload,
} from '@piar/accounts-repository';
import type { HttpClient } from '@piar/infra-client-common-http';
import { buildDynamicTableUrl } from '@piar/infra-client-dynamic-table';
import { decodeAccount, invalidResponse } from './account-response';

export class ReactAccountsRepositoryAdapter implements AccountsRepository {
  constructor(private readonly http: Pick<HttpClient, 'get' | 'patch' | 'delete'>) {}

  async list({ filters, ...query }: AccountListQuery): Promise<PaginatedAccounts> {
    const role = filters?.role;
    const url = buildDynamicTableUrl('/accounts', {
      ...query,
      filters: typeof role === 'string' || Array.isArray(role) ? { role } : undefined,
    });

    const result = await this.http.get<PaginatedAccounts>(url);
    if (
      !result ||
      !Array.isArray(result.rows) ||
      !Number.isSafeInteger(result.total) ||
      result.total < 0
    ) {
      throw invalidResponse();
    }
    return { rows: result.rows.map(decodeAccount), total: result.total };
  }

  async getById(id: AccountId) {
    return decodeAccount(await this.http.get<unknown>(this.accountPath(id)));
  }

  async update(
    id: AccountId,
    { accountCode, email, role, expectedUpdatedAt }: UpdateAccountPayload,
  ) {
    return decodeAccount(
      await this.http.patch<unknown>(this.accountPath(id), {
        accountCode,
        email,
        role,
        expectedUpdatedAt,
      }),
    );
  }

  async delete(id: AccountId): Promise<void> {
    await this.http.delete(this.accountPath(id));
  }

  private accountPath(id: AccountId): string {
    return `/accounts/${encodeURIComponent(id)}`;
  }
}
