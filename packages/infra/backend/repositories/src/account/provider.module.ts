import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountRepository } from './repository';
import { AccountPort } from '@piar/domain-models';
import { AccountOrmEntity } from './orm.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AccountOrmEntity])],
  providers: [
    {
      provide: AccountPort,
      useClass: AccountRepository,
    },
  ],
  exports: [AccountPort],
})
export class AccountRepositoryProviderModule {}
