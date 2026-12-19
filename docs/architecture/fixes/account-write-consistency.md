# Account write consistency

The [Account policy](../../../packages/domain/models/src/entities/account/account.rules.ts) is
shared by the Accounts and Auth adapters. Only the authenticated request supplies the actor.
Administrators may edit their own profile and cannot delete or demote themselves.

[AccountRepository](../../../packages/infra/backend/repositories/src/account/repository.ts)
takes a PostgreSQL `SHARE ROW EXCLUSIVE` lock in a read-committed transaction. Reads can continue.
The lock serializes [administrator provisioning](../../features/auth-feature.md), local first-user
registration, and edits. It also protects the current actor check and the post-write invariant.
A change affecting administrators rolls back if it leaves no administrator with a login email
and a supported password hash. Nullable legacy fields remain readable.

A profile patch loads the current row under the lock. The backoffice sends changed fields and
`expectedUpdatedAt` from its last read. A stale timestamp returns 409. Clients that omit it still
receive partial-update semantics. A null email clears it when the administrator invariant permits.
Unique constraints protect the code and email. Authentication reads the identity and hash together
and returns only the mapped account.

Preserve these guarantees in additional adapters. The [PostgreSQL tests](../../../packages/infra/backend/repositories/tests/account-postgres.test.ts)
cover competing writes, provisioning, rejected access loss, version conflicts, and credential
ownership. Run them on an isolated database using the [verification guide](../../features/quality-gates.md).
