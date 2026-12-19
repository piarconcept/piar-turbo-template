import { DynamicModule, Module, type ModuleMetadata } from '@nestjs/common';
import { DynamicPagePort } from '@piar/domain-models';
import { DynamicPageRepositoryAdapter } from '@piar/dynamic-page-infra-backend';
import {
  CreateDynamicPageUseCase,
  CreateDynamicPageUseCaseExecuter,
  DeleteDynamicPageUseCase,
  DeleteDynamicPageUseCaseExecuter,
  GetDynamicPageByCodeUseCase,
  GetDynamicPageByCodeUseCaseExecuter,
  GetDynamicPageBySlugUseCase,
  GetDynamicPageBySlugUseCaseExecuter,
  GetDynamicPageUseCase,
  GetDynamicPageUseCaseExecuter,
  ListDynamicPagesUseCase,
  ListDynamicPagesUseCaseExecuter,
  UpdateDynamicPageUseCase,
  UpdateDynamicPageUseCaseExecuter,
} from '../use-cases';
import { DynamicPageController } from '../controllers';

@Module({
  controllers: [DynamicPageController],
})
export class DynamicPageModule {
  static register(imports: ModuleMetadata['imports']): DynamicModule {
    return {
      module: DynamicPageModule,
      imports,
      providers: [
        // Repositories
        {
          provide: DynamicPageRepositoryAdapter,
          useFactory: (dynamicPagePort: DynamicPagePort) =>
            new DynamicPageRepositoryAdapter(dynamicPagePort),
          inject: [DynamicPagePort],
        },
        // Use Cases
        {
          provide: ListDynamicPagesUseCase,
          useFactory: (repository: DynamicPageRepositoryAdapter) =>
            new ListDynamicPagesUseCaseExecuter(repository),
          inject: [DynamicPageRepositoryAdapter],
        },
        {
          provide: GetDynamicPageUseCase,
          useFactory: (repository: DynamicPageRepositoryAdapter) =>
            new GetDynamicPageUseCaseExecuter(repository),
          inject: [DynamicPageRepositoryAdapter],
        },
        {
          provide: GetDynamicPageByCodeUseCase,
          useFactory: (repository: DynamicPageRepositoryAdapter) =>
            new GetDynamicPageByCodeUseCaseExecuter(repository),
          inject: [DynamicPageRepositoryAdapter],
        },
        {
          provide: GetDynamicPageBySlugUseCase,
          useFactory: (repository: DynamicPageRepositoryAdapter) =>
            new GetDynamicPageBySlugUseCaseExecuter(repository),
          inject: [DynamicPageRepositoryAdapter],
        },
        {
          provide: CreateDynamicPageUseCase,
          useFactory: (repository: DynamicPageRepositoryAdapter) =>
            new CreateDynamicPageUseCaseExecuter(repository),
          inject: [DynamicPageRepositoryAdapter],
        },
        {
          provide: UpdateDynamicPageUseCase,
          useFactory: (repository: DynamicPageRepositoryAdapter) =>
            new UpdateDynamicPageUseCaseExecuter(repository),
          inject: [DynamicPageRepositoryAdapter],
        },
        {
          provide: DeleteDynamicPageUseCase,
          useFactory: (repository: DynamicPageRepositoryAdapter) =>
            new DeleteDynamicPageUseCaseExecuter(repository),
          inject: [DynamicPageRepositoryAdapter],
        },
      ],
      exports: [],
    };
  }
}
