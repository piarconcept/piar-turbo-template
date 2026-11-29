import type {
  AccountId,
  AccountPublic,
  AccountsRepository,
  UpdateAccountPayload,
} from '@piar/accounts-repository';

export type UpdateAccountRequest = { id: AccountId; payload: UpdateAccountPayload };
export type UpdateAccountResponse = AccountPublic;

export class UpdateAccountUseCase {
  constructor(private readonly accounts: AccountsRepository) {}

  execute({ id, payload }: UpdateAccountRequest): Promise<UpdateAccountResponse> {
    return this.accounts.update(id, payload);
  }
}
