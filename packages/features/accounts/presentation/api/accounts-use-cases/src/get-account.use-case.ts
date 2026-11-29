import type { AccountId, AccountPublic, AccountsRepository } from '@piar/accounts-repository';

export type GetAccountRequest = AccountId;
export type GetAccountResponse = AccountPublic;

export class GetAccountUseCase {
  constructor(private readonly accounts: AccountsRepository) {}

  execute(id: GetAccountRequest): Promise<GetAccountResponse> {
    return this.accounts.getById(id);
  }
}
