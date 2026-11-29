import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  assertAnotherAdminExists,
  ResourceAlreadyExistsError,
  type AccountEntity,
  type AccountId,
  type AccountPort,
  type AccountProfilePatch,
} from '@piar/domain-models';
import type { DynamicQuery, PaginatedResult } from '@piar/domain-dynamic-form';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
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

  async comparePassword(email: string, password: string): Promise<boolean> {
    const row = await this.accounts.findOne({
      select: { passwordHash: true },
      where: { email },
    });
    return row?.passwordHash ? bcrypt.compare(password, row.passwordHash) : false;
  }

  async create(account: AccountEntity, password?: string): Promise<AccountEntity> {
    const passwordHash = password ? await bcrypt.hash(password, 10) : null;
    return this.write(async (accounts) => {
      const role = (await accounts.exists()) ? 'user' : 'admin';
      await this.ensureUniqueProfile(accounts, account);
      const row = await accounts.save(
        accounts.create({
          ...AccountFactory.fromDomain(account),
          passwordHash,
          role,
        }),
      );
      return AccountFactory.toDomain(row);
    });
  }

  async update(id: AccountId, patch: AccountProfilePatch): Promise<AccountEntity | null> {
    return this.write(async (accounts) => {
      const row = await accounts.findOneBy({ id });
      if (!row) return null;

      const account = AccountFactory.toDomain(row).withProfile(patch);
      if (row.role === 'admin' && account.role !== 'admin') {
        await this.requireAnotherAdmin(accounts, id);
      }

      await this.ensureUniqueProfile(accounts, account, row);
      const updated = await accounts.save({ id, ...AccountFactory.fromDomain(account) });
      return AccountFactory.toDomain({ ...row, ...updated });
    });
  }

  async delete(id: AccountId): Promise<boolean> {
    return this.write(async (accounts) => {
      const row = await accounts.findOneBy({ id });
      if (!row) return false;
      if (row.role === 'admin') await this.requireAnotherAdmin(accounts, id);

      await accounts.delete({ id });
      return true;
    });
  }

  private async write<T>(operation: (accounts: Repository<AccountOrmEntity>) => Promise<T>) {
    return this.accounts.manager.transaction('READ COMMITTED', async (manager) => {
      const accounts = manager.getRepository(AccountOrmEntity);
      const driver = manager.connection.driver;
      const { schema, tableName } = accounts.metadata;
      const table = [schema, tableName]
        .filter(Boolean)
        .map((part) => driver.escape(part!))
        .join('.');
      // Serialize account writes, including the first registration. Reads can continue.
      await manager.query(`LOCK TABLE ${table} IN SHARE ROW EXCLUSIVE MODE`);
      return operation(accounts);
    });
  }

  private async requireAnotherAdmin(accounts: Repository<AccountOrmEntity>, id: AccountId) {
    const hasAnotherAdmin = await accounts
      .createQueryBuilder('account')
      .where('account.role = :role AND account.id <> :id', { role: 'admin', id })
      .getExists();
    assertAnotherAdminExists(hasAnotherAdmin);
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
