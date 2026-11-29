import type { AccountId, AccountsRepository } from '@piar/accounts-repository';

export type DeleteAccountRequest = AccountId;
export type DeleteAccountResponse = void;

export class DeleteAccountUseCase {
  constructor(private readonly accounts: AccountsRepository) {}

  execute(id: DeleteAccountRequest): Promise<DeleteAccountResponse> {
    return this.accounts.delete(id);
  }
}
