import 'reflect-metadata';
import { createMigrationSource } from './migration-source';

// Only the migration CLI loads this file. BFF startup never runs DDL.
export const AppDataSource = createMigrationSource(process.env.DATABASE_URL);
