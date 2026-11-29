# PostgreSQL and TypeORM

Set `DATABASE_URL` for a dedicated PostgreSQL database. The BFFs compose the shared
[TypeORM module](../../packages/infra/backend/common/typeorm/src/typeorm.module.ts) and register
entities through repository provider modules. Without configured migrations, this template enables
TypeORM schema synchronization for local bootstrap. In production, configure and review explicit
migrations before changing schemas. Passing migrations to `TypeormModule.forRoot` enables
migration execution and disables synchronization.

The [standalone data source](../../packages/infra/backend/common/typeorm/src/data-source.ts) is a
minimal entry point for adopters to register their entities and migrations. Test schema changes on
an isolated database and consider mixed versions during a release. The
[security runbook](../security/operations-runbook.md) covers backup and rollback.

Account uses its existing `Account` table, UUID primary key, unique code and email, and nullable
profile and hash columns. TypeORM excludes the hash from default reads. The password check selects
only that field, and profile writes leave it untouched. See
[Account write consistency](../architecture/fixes/account-write-consistency.md) for concurrency
guarantees and the [feature guide](creating-features-guide.md) for the adapter layout.
