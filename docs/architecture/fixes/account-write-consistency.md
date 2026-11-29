# Account write consistency

The first persisted account receives the administrator role. Every subsequent registration starts
as a user. Once an administrator exists, deleting or demoting one must leave another administrator.

[AccountRepository](../../../packages/infra/backend/repositories/src/account/repository.ts) uses
a PostgreSQL `SHARE ROW EXCLUSIVE` lock on the Account table in a read-committed transaction.
That lock serializes account writes while profile reads can continue. The first-account decision,
last-admin check, and write each run within this boundary. A partial profile update reads the
current row inside the transaction so it cannot recreate an account deleted by another request or
overwrite unrelated fields with a stale snapshot. A unique constraint protects each identifier.

Keep these guarantees when implementing another persistence adapter. The
[PostgreSQL integration test](../../../packages/infra/backend/repositories/tests/account-postgres.test.ts)
covers concurrent registration and competing administrator mutations against an isolated schema.
Run it using a dedicated development PostgreSQL database
[as described in the verification guide](../../features/quality-gates.md).
