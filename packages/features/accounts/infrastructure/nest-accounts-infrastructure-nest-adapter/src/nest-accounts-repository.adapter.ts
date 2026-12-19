import type {
  AccountListQuery,
  AccountPublic,
  AccountsRepository,
  PaginatedAccounts,
  UpdateAccountPayload,
} from '@piar/accounts-repository';
import { authorizeAccountWrite, isAccountRole, NotFoundError } from '@piar/domain-models';
import type { AccountId, AccountPort } from '@piar/domain-models';
import { serializeAccount } from './account.serializer';

export class NestAccountsRepositoryAdapter implements AccountsRepository {
  constructor(
    private readonly accounts: AccountPort,
    private readonly getActorId: () => AccountId | undefined,
  ) {}

  async list({ filters, ...query }: AccountListQuery): Promise<PaginatedAccounts> {
    const role = filters?.role;
    const validRole = isAccountRole(role) || (Array.isArray(role) && role.every(isAccountRole));
    const { rows, total } = await this.accounts.list({
      ...query,
      filters: validRole ? { role } : undefined,
    });
    return { rows: rows.map(serializeAccount), total };
  }

  async getById(id: AccountId): Promise<AccountPublic> {
    const account = await this.accounts.getById(id);
    if (!account) throw this.notFound(id);
    return serializeAccount(account);
  }

  async update(
    id: AccountId,
    { accountCode, email, role, expectedUpdatedAt }: UpdateAccountPayload,
  ) {
    const actorId = authorizeAccountWrite(this.getActorId(), id, 'update', role);
    const account = await this.accounts.update(
      id,
      { accountCode, email, role: role ?? undefined },
      { actorId, expectedUpdatedAt: expectedUpdatedAt ? new Date(expectedUpdatedAt) : undefined },
    );
    if (!account) throw this.notFound(id);
    return serializeAccount(account);
  }

  async delete(id: AccountId): Promise<void> {
    const actorId = authorizeAccountWrite(this.getActorId(), id, 'delete');
    if (!(await this.accounts.delete(id, { actorId }))) throw this.notFound(id);
  }

  private notFound(id: AccountId): NotFoundError {
    return new NotFoundError('Account', id, 'account_not_found');
  }
}
