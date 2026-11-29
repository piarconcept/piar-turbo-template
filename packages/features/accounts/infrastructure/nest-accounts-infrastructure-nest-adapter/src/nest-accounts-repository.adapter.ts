import type {
  AccountListQuery,
  AccountPublic,
  AccountsRepository,
  PaginatedAccounts,
  UpdateAccountPayload,
} from '@piar/accounts-repository';
import { ForbiddenError, isAccountRole, NotFoundError } from '@piar/domain-models';
import type { AccountId, AccountPort } from '@piar/domain-models';
import { serializeAccount } from './account.serializer';

export class NestAccountsRepositoryAdapter implements AccountsRepository {
  constructor(
    private readonly accounts: AccountPort,
    private readonly getActorId: () => AccountId | undefined,
  ) {}

  async list({ filters, ...query }: AccountListQuery): Promise<PaginatedAccounts> {
    const role = filters?.role;
    const { rows, total } = await this.accounts.list({
      ...query,
      filters: isAccountRole(role) ? { role } : undefined,
    });
    return { rows: rows.map(serializeAccount), total };
  }

  async getById(id: AccountId): Promise<AccountPublic> {
    const account = await this.accounts.getById(id);
    if (!account) throw this.notFound(id);
    return serializeAccount(account);
  }

  async update(id: AccountId, { accountCode, email, role }: UpdateAccountPayload) {
    if (id === this.requireActor()) {
      const existing = await this.accounts.getById(id);
      if (!existing) throw this.notFound(id);
      if ((role ?? existing.role) !== 'admin') {
        throw new ForbiddenError(
          'You cannot remove your own admin role',
          { id },
          'account_cannot_demote_self',
        );
      }
    }

    const account = await this.accounts.update(id, { accountCode, email, role: role ?? undefined });
    if (!account) throw this.notFound(id);
    return serializeAccount(account);
  }

  async delete(id: AccountId): Promise<void> {
    if (id === this.requireActor()) {
      throw new ForbiddenError(
        'You cannot delete your own account',
        { id },
        'account_cannot_delete_self',
      );
    }
    if (!(await this.accounts.delete(id))) throw this.notFound(id);
  }

  private requireActor(): AccountId {
    const actorId = this.getActorId();
    if (!actorId) throw new ForbiddenError('Authenticated administrator context is required');
    return actorId;
  }

  private notFound(id: AccountId): NotFoundError {
    return new NotFoundError('Account', id, 'account_not_found');
  }
}
