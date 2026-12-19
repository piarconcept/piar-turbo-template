import { DataSource } from 'typeorm';
import {
  AccountOrmEntity,
  ContactSubmissionOrmEntity,
  DynamicPageOrmEntity,
} from '@piar/infra-backend-repositories';
import { databaseOptions } from './database-options';
import { TemplateBaseline1797638400000 } from './migrations/1797638400000-template-baseline';

export function createMigrationSource(url?: string, schema?: string) {
  return new DataSource({
    ...databaseOptions(url),
    schema,
    entities: [AccountOrmEntity, ContactSubmissionOrmEntity, DynamicPageOrmEntity],
    migrations: [TemplateBaseline1797638400000],
  });
}
