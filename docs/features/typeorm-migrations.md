# PostgreSQL and TypeORM

Both BFFs require a PostgreSQL connection. Use a dedicated database and give the application
role only the privileges it needs. BFF startup never synchronizes tables, installs extensions,
drops a schema or runs migrations. This also applies in development.

## Setup and deployment

1. Create a database on PostgreSQL 13 or later with `gen_random_uuid()` available. CI tests
   PostgreSQL 17. Set `DATABASE_URL` in each BFF's `.env` and export the migration connection URL in
   your shell. Use a deployment role with schema permissions for this step.
2. Run `pnpm db:migrate` from the repository root before starting either BFF. This builds the
   [standalone data source](../../packages/infra/backend/common/typeorm/src/migration-source.ts)
   and applies pending migrations through the TypeORM CLI.
3. [Provision the first administrator](auth-feature.md) and verify `GET /health/detailed` on both
   BFFs. The readiness check runs a database query. The [integration test](../../scripts/bff-postgres.test.mjs)
   also exercises the actual tables, registration, login and an optimistic update.

The [baseline](../../packages/infra/backend/common/typeorm/src/migrations/1797638400000-template-baseline.ts)
creates missing tables and checks the required columns and unique constraints of pre-existing
tables. It leaves registered accounts, hashes, contact submissions and page content in place.
On a mismatch the transaction aborts. Review the existing schema, take a backup, and prepare
an explicit corrective migration before retrying. Never drop existing tables to replay the baseline.

## Subsequent migrations

Add a timestamped migration to the same folder and register it in the migration source.
Keep historical migrations independent of current entity metadata. Check upgrades on a copy
of the previous schema and on a new database, including mixed application versions during a
rolling deployment. Use the [operations runbook](../security/operations-runbook.md) for rollback.
The initial migration cannot safely reverse ownership of existing data and refuses a destructive
downgrade. Use a tested restore for that case.

[Account write consistency](../architecture/fixes/account-write-consistency.md) covers transactions
and administrator access. The [feature guide](creating-features-guide.md) covers adapter boundaries.
