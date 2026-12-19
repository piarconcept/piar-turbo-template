import { DynamicModule, Module, type ModuleMetadata } from '@nestjs/common';
import { ContactSubmissionPort } from '@piar/domain-models';
import { ContactSubmissionRepositoryAdapter } from '@piar/contact-infra-backend';
import {
  DeleteContactSubmissionUseCase,
  DeleteContactSubmissionUseCaseExecuter,
  GetContactSubmissionUseCase,
  GetContactSubmissionUseCaseExecuter,
  ListContactSubmissionsUseCase,
  ListContactSubmissionsUseCaseExecuter,
  UpdateContactSubmissionUseCase,
  UpdateContactSubmissionUseCaseExecuter,
} from '../use-cases';
import { ContactSubmissionController } from '../controllers';

@Module({
  controllers: [ContactSubmissionController],
})
export class ContactSubmissionModule {
  static register(imports: ModuleMetadata['imports']): DynamicModule {
    return {
      module: ContactSubmissionModule,
      imports,
      providers: [
        {
          provide: ContactSubmissionRepositoryAdapter,
          useFactory: (contactSubmissionPort: ContactSubmissionPort) =>
            new ContactSubmissionRepositoryAdapter(contactSubmissionPort),
          inject: [ContactSubmissionPort],
        },
        {
          provide: ListContactSubmissionsUseCase,
          useFactory: (repository: ContactSubmissionRepositoryAdapter) =>
            new ListContactSubmissionsUseCaseExecuter(repository),
          inject: [ContactSubmissionRepositoryAdapter],
        },
        {
          provide: GetContactSubmissionUseCase,
          useFactory: (repository: ContactSubmissionRepositoryAdapter) =>
            new GetContactSubmissionUseCaseExecuter(repository),
          inject: [ContactSubmissionRepositoryAdapter],
        },
        {
          provide: DeleteContactSubmissionUseCase,
          useFactory: (repository: ContactSubmissionRepositoryAdapter) =>
            new DeleteContactSubmissionUseCaseExecuter(repository),
          inject: [ContactSubmissionRepositoryAdapter],
        },
        {
          provide: UpdateContactSubmissionUseCase,
          useFactory: (repository: ContactSubmissionRepositoryAdapter) =>
            new UpdateContactSubmissionUseCaseExecuter(repository),
          inject: [ContactSubmissionRepositoryAdapter],
        },
      ],
      exports: [],
    };
  }
}
