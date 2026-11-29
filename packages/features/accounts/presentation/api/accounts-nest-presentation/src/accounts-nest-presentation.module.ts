import { Module, type DynamicModule, type ModuleMetadata } from '@nestjs/common';
import { ACCOUNTS_REPOSITORY, type AccountsRepository } from '@piar/accounts-repository';
import {
  DeleteAccountUseCase,
  GetAccountUseCase,
  ListAccountsUseCase,
  UpdateAccountUseCase,
} from '@piar/accounts-use-cases';
import { accountsRepositoryProvider } from '@piar/nest-accounts-infrastructure-nest-adapter';
import { AccountsController } from './accounts.controller';

@Module({ controllers: [AccountsController] })
export class AccountsNestPresentationModule {
  static register(imports: ModuleMetadata['imports']): DynamicModule {
    return {
      module: AccountsNestPresentationModule,
      imports,
      providers: [
        accountsRepositoryProvider,
        ...[ListAccountsUseCase, GetAccountUseCase, UpdateAccountUseCase, DeleteAccountUseCase].map(
          (UseCase) => ({
            provide: UseCase,
            inject: [ACCOUNTS_REPOSITORY],
            useFactory: (repository: AccountsRepository) => new UseCase(repository),
          }),
        ),
      ],
    };
  }
}
