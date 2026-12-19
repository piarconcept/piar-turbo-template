import { expect, it } from 'vitest';
import { createTypeOrmModuleOptions } from '../src';

it('disables schema changes at startup in every environment', () => {
  expect(createTypeOrmModuleOptions('postgresql://localhost/app')).toMatchObject({
    type: 'postgres',
    synchronize: false,
    dropSchema: false,
    migrationsRun: false,
    installExtensions: false,
    autoLoadEntities: true,
  });
});
it.each([undefined, '', 'not a url', 'https://example.org'])(
  'rejects invalid database configuration',
  (url) => {
    expect(() => createTypeOrmModuleOptions(url)).toThrow('DATABASE_URL');
  },
);
