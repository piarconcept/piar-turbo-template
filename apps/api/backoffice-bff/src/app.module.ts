import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { minutes, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AccountsNestPresentationModule } from '@piar/accounts-nest-presentation';
import { AuthModule } from '@piar/auth-api';
import { ContactSubmissionModule } from '@piar/contact-api';
import { ContactSubmissionPort, DynamicPagePort } from '@piar/domain-models';
import { DynamicPageModule } from '@piar/dynamic-page-api';
import { HealthModule } from '@piar/health-api';
import { ApplicationErrorFilter, GlobalExceptionFilter } from '@piar/infra-backend-common-error';
import { TypeormModule } from '@piar/infra-backend-common-typeorm';
import {
  AccountRepositoryProviderModule,
  ContactSubmissionRepository,
  ContactSubmissionRepositoryProviderModule,
  DynamicPageRepository,
  DynamicPageRepositoryProviderModule,
} from '@piar/infra-backend-repositories';
import { SearchModule } from '@piar/search-api';
import { loadConfigurationParams } from './config';

const ENV_FILE = '.env';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      expandVariables: true,
      load: [() => loadConfigurationParams()],
      envFilePath: [ENV_FILE],
    }),
    ThrottlerModule.forRoot([
      { name: 'short', ttl: minutes(1), limit: 60 },
      { name: 'long', ttl: minutes(15), limit: 500 },
    ]),

    // Modules
    HealthModule.register(),
    TypeormModule.forRoot(),
    AuthModule.register([AccountRepositoryProviderModule]),
    ContactSubmissionModule.register({
      contactSubmissionPort: {
        provide: ContactSubmissionPort,
        useClass: ContactSubmissionRepository,
      },
    }),
    DynamicPageModule.register({
      dynamicPagePort: {
        provide: DynamicPagePort,
        useClass: DynamicPageRepository,
      },
    }),
    AccountsNestPresentationModule.register([AccountRepositoryProviderModule]),
    SearchModule.register([AccountRepositoryProviderModule]),

    // Providers
    ContactSubmissionRepositoryProviderModule,
    DynamicPageRepositoryProviderModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: ApplicationErrorFilter,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
  exports: [ConfigModule],
})
export class AppModule {}
