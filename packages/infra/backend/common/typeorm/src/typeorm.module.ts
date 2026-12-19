import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';
import { databaseOptions } from './database-options';

export function createTypeOrmModuleOptions(databaseUrl?: string): TypeOrmModuleOptions {
  return { ...databaseOptions(databaseUrl), autoLoadEntities: true };
}

@Module({})
export class TypeormModule {
  static forRoot(): DynamicModule {
    return {
      module: TypeormModule,
      imports: [
        TypeOrmModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (config: ConfigService) =>
            createTypeOrmModuleOptions(config.get<string>('DATABASE_URL')),
        }),
      ],
      exports: [TypeOrmModule],
    };
  }
}
