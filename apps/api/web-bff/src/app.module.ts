import { DataSource } from 'typeorm';
import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { minutes, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { HealthModule } from '@piar/health-api';
import { GlobalExceptionFilter } from '@piar/infra-backend-common-error';
import { TypeormModule } from '@piar/infra-backend-common-typeorm';
import {
  ContactSubmissionRepositoryProviderModule,
  DynamicPageRepositoryProviderModule,
} from '@piar/infra-backend-repositories';
import { WebContactSubmissionModule } from '@piar/contact-api';
import { WebDynamicPageModule } from '@piar/dynamic-page-api';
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
    HealthModule.register({
      inject: [DataSource],
      useFactory: (database: DataSource) => () => database.query('SELECT 1'),
    }),
    TypeormModule.forRoot(),
    WebContactSubmissionModule.register([ContactSubmissionRepositoryProviderModule]),
    WebDynamicPageModule.register([DynamicPageRepositoryProviderModule]),
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
  exports: [ConfigModule],
})
export class AppModule {}
