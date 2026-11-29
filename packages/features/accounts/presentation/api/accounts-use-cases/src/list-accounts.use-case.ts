import type {
  AccountListQuery,
  AccountsRepository,
  PaginatedAccounts,
} from '@piar/accounts-repository';

export type ListAccountsRequest = AccountListQuery;
export type ListAccountsResponse = PaginatedAccounts;

export class ListAccountsUseCase {
  constructor(private readonly accounts: AccountsRepository) {}

  execute(query: ListAccountsRequest): Promise<ListAccountsResponse> {
    return this.accounts.list({ ...query, searchQuery: query.searchQuery?.trim() || undefined });
  }
}
