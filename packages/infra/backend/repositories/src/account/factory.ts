import { AccountEntity } from '@piar/domain-models';
import type { AccountOrmEntity } from './orm.entity';

export class AccountFactory {
  static toDomain(row: AccountOrmEntity): AccountEntity {
    return new AccountEntity({
      id: row.id,
      accountCode: row.accountCode,
      email: row.email ?? undefined,
      role: row.role ?? undefined,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  static fromDomain(account: AccountEntity) {
    return {
      accountCode: account.accountCode,
      email: account.email ?? null,
      role: account.role ?? null,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
    };
  }
}
