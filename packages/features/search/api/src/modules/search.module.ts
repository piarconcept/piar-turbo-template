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
        SearchBackofficeUseCaseExecuter,
        {
          provide: SearchBackofficeUseCase,
          useExisting: SearchBackofficeUseCaseExecuter,
        },
      ],
      exports: [],
    };
  }
}
