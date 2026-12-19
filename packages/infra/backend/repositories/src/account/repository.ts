import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  ApplicationError,
  assertAnotherAdminExists,
  authorizeAccountWrite,
  ErrorCode,
  ForbiddenError,
  type AccountWriteContext,
  ResourceAlreadyExistsError,
  type AccountEntity,
  type AccountId,
  type AccountPort,
  type AccountProfilePatch,
} from '@piar/domain-models';
import type { DynamicQuery, PaginatedResult } from '@piar/domain-dynamic-form';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { isEmail } from 'class-validator';
import {
  applyAllowedFilters,
  applyAllowedSort,
  applyTextSearch,
  resolveListWindow,
} from '../common/dynamic-query';
import { AccountFactory } from './factory';
import { AccountOrmEntity } from './orm.entity';

@Injectable()
export class AccountRepository implements AccountPort {
  constructor(
    @InjectRepository(AccountOrmEntity)
    private readonly accounts: Repository<AccountOrmEntity>,
  ) {}

  async list(query: DynamicQuery): Promise<PaginatedResult<AccountEntity>> {
    const { skip, limit } = resolveListWindow(query);
    const collection = this.accounts.createQueryBuilder('account');

    applyTextSearch(collection, 'account', ['accountCode', 'email', 'role'], query.searchQuery);
    applyAllowedFilters(collection, 'account', query.filters, { role: 'role' });
    applyAllowedSort(
      collection,
      'account',
      query.sort,
      {
        accountCode: 'accountCode',
        email: 'email',
        role: 'role',
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
      { key: 'updatedAt', direction: 'DESC' },
    );

    const [rows, total] = await collection
      .addOrderBy('account.id', 'ASC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();
    return { rows: rows.map(AccountFactory.toDomain), total };
  }

  async getById(id: AccountId): Promise<AccountEntity | null> {
    const row = await this.accounts.findOneBy({ id });
    return row ? AccountFactory.toDomain(row) : null;
  }

  async getByAccountCode(accountCode: string): Promise<AccountEntity | null> {
    const row = await this.accounts.findOneBy({ accountCode });
    return row ? AccountFactory.toDomain(row) : null;
  }

  async getByEmail(email: string): Promise<AccountEntity | null> {
    const row = await this.accounts.findOneBy({ email });
    return row ? AccountFactory.toDomain(row) : null;
  }

  async authenticate(email: string, password: string): Promise<AccountEntity | null> {
    const row = await this.accounts
      .createQueryBuilder('account')
      .addSelect('account.passwordHash')
      .where('account.email = :email', { email })
      .getOne();
    if (!row?.passwordHash || !(await bcrypt.compare(password, row.passwordHash))) return null;
    return AccountFactory.toDomain(row);
  }

  create(account: AccountEntity, password: string, localBootstrap = false): Promise<AccountEntity> {
    return this.insertAccount(account, password, localBootstrap ? 'local' : 'regular');
  }

  /** Deployment-only operation, deliberately absent from the application port. */
  bootstrapAdmin(account: AccountEntity, password: string): Promise<AccountEntity> {
    return this.insertAccount(account, password, 'bootstrap');
  }

  private async insertAccount(
    account: AccountEntity,
    password: string,
    mode: 'regular' | 'local' | 'bootstrap',
  ) {
    if (!password || !account.email || !isEmail(account.email)) {
      throw new Error('Registration requires valid sign-in credentials.');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    return this.write(async (accounts) => {
      if (mode === 'bootstrap' && (await accounts.existsBy({ role: 'admin' }))) {
        throw new ForbiddenError('An administrator already exists.');
      }
      const isAdmin = mode === 'bootstrap' || (mode === 'local' && !(await accounts.exists()));
      await this.ensureUniqueProfile(accounts, account);
      const row = await accounts.save(
        accounts.create({
          ...AccountFactory.fromDomain(account),
          passwordHash,
          role: isAdmin ? 'admin' : 'user',
        }),
      );
      return AccountFactory.toDomain(row);
    });
  }

  async update(
    id: AccountId,
    patch: AccountProfilePatch,
    context: AccountWriteContext,
  ): Promise<AccountEntity | null> {
    return this.write(async (accounts) => {
      const actorId = authorizeAccountWrite(context.actorId, id, 'update', patch.role);
      await this.requireCurrentAdmin(accounts, actorId);
      const row = await accounts.findOneBy({ id });
      if (!row) return null;
      if (
        context.expectedUpdatedAt &&
        row.updatedAt.getTime() !== context.expectedUpdatedAt.getTime()
      ) {
        throw new ApplicationError(
          ErrorCode.CONFLICT,
          'The account has changed',
          undefined,
          'account_version_conflict',
        );
      }

      const account = AccountFactory.toDomain(row).withProfile(patch);
      await this.ensureUniqueProfile(accounts, account, row);
      const updated = await accounts.save({ id, ...AccountFactory.fromDomain(account) });
      if (row.role === 'admin' || account.role === 'admin') {
        assertAnotherAdminExists(await this.hasAdminAccess(accounts));
      }
      return AccountFactory.toDomain({ ...row, ...updated });
    });
  }

  async delete(id: AccountId, context: AccountWriteContext): Promise<boolean> {
    return this.write(async (accounts) => {
      const actorId = authorizeAccountWrite(context.actorId, id, 'delete');
      await this.requireCurrentAdmin(accounts, actorId);
      const row = await accounts.findOneBy({ id });
      if (!row) return false;
      await accounts.delete({ id });
      if (row.role === 'admin') assertAnotherAdminExists(await this.hasAdminAccess(accounts));
      return true;
    });
  }

  private async write<T>(operation: (accounts: Repository<AccountOrmEntity>) => Promise<T>) {
    return this.accounts.manager.transaction('READ COMMITTED', async (manager) => {
      const accounts = manager.getRepository(AccountOrmEntity);
      const driver = manager.connection.driver;
      const { schema, tableName } = accounts.metadata;
      const table = [schema, tableName]
        .filter((part): part is string => Boolean(part))
        .map((part) => driver.escape(part))
        .join('.');
      // Serialize account writes, including the first registration. Reads can continue.
      await manager.query(`LOCK TABLE ${table} IN SHARE ROW EXCLUSIVE MODE`);
      return operation(accounts);
    });
  }

  private async requireCurrentAdmin(accounts: Repository<AccountOrmEntity>, actorId: AccountId) {
    if (!actorId || !(await accounts.existsBy({ id: actorId, role: 'admin' }))) {
      throw new ForbiddenError('An active administrator is required');
    }
  }

  private async hasAdminAccess(accounts: Repository<AccountOrmEntity>) {
    // Older rows can have a role without credentials. Verify the same email policy used at login.
    const candidates = accounts
      .createQueryBuilder('account')
      .select(['account.id', 'account.email'])
      .where('account.role = :role', { role: 'admin' })
      .andWhere('account.email IS NOT NULL')
      .andWhere('account.passwordHash ~ :hashPattern', {
        hashPattern: '^[$]2[aby][$](0[4-9]|[12][0-9]|3[01])[$][./A-Za-z0-9]{53}$',
      })
      .orderBy('account.id', 'ASC')
      .take(50);
    let offset = 0;
    while (true) {
      const rows = await candidates.skip(offset).getMany();
      if (rows.some(({ email }) => email && email.length <= 254 && isEmail(email))) return true;
      if (rows.length < 50) break;
      offset += rows.length;
    }
    return false;
  }

  private async ensureUniqueProfile(
    accounts: Repository<AccountOrmEntity>,
    account: AccountEntity,
    previous?: AccountOrmEntity,
  ): Promise<void> {
    if (
      account.accountCode !== previous?.accountCode &&
      (await accounts.existsBy({ accountCode: account.accountCode }))
    ) {
      throw new ResourceAlreadyExistsError(
        'Account code',
        account.accountCode,
        'account_code_exists',
      );
    }
    if (
      account.email &&
      account.email !== previous?.email &&
      (await accounts.existsBy({ email: account.email }))
    ) {
      throw new ResourceAlreadyExistsError('Account email', account.email, 'account_email_exists');
    }
  }
}
