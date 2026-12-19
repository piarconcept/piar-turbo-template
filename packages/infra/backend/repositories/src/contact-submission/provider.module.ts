import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactSubmissionRepository } from './repository';
import { ContactSubmissionOrmEntity } from './orm.entity';
import { ContactSubmissionPort } from '@piar/domain-models';

@Module({
  imports: [TypeOrmModule.forFeature([ContactSubmissionOrmEntity])],
  providers: [
    {
      provide: ContactSubmissionPort,
      useClass: ContactSubmissionRepository,
    },
  ],
  exports: [ContactSubmissionPort],
})
export class ContactSubmissionRepositoryProviderModule {}
