import { AccountPort } from '@piar/domain-models';
import { DynamicModule, Module, ModuleMetadata } from '@nestjs/common';
import { SearchController } from '../controllers';
import { SearchBackofficeUseCase, SearchBackofficeUseCaseExecuter } from '../use-cases';

@Module({
  controllers: [SearchController],
})
export class SearchModule {
  static register(imports: ModuleMetadata['imports']): DynamicModule {
    return {
      module: SearchModule,
      imports,
      providers: [
        {
          provide: SearchBackofficeUseCase,
          inject: [AccountPort],
          useFactory: (accounts: AccountPort) => new SearchBackofficeUseCaseExecuter(accounts),
        },
      ],
      exports: [],
    };
  }
}
