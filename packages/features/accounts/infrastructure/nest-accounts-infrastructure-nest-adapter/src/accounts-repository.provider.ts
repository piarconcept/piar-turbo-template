import { Scope, type FactoryProvider } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { ACCOUNTS_REPOSITORY, type AccountsRepository } from '@piar/accounts-repository';
import { AccountPort } from '@piar/domain-models';
import type { JwtPayload } from '@piar/infra-backend-common-security';
import { NestAccountsRepositoryAdapter } from './nest-accounts-repository.adapter';

export const accountsRepositoryProvider: FactoryProvider<AccountsRepository> = {
  provide: ACCOUNTS_REPOSITORY,
  scope: Scope.REQUEST,
  inject: [AccountPort, REQUEST],
  useFactory: (port: AccountPort, request: { user?: JwtPayload }) =>
    new NestAccountsRepositoryAdapter(port, () => request.user?.accountId),
};
