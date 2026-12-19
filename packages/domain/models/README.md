# @piar/domain-models

Domain entities own their invariants and expose persistence ports. Shared identifiers, supported
language codes and typed collection results have a single definition here. HTTP status codes,
serialization, database mappings and form layout belong in their adapters.

See the [Account example](../../../docs/features/creating-features-guide.md).
Run `pnpm --filter @piar/domain-models test` to check the entities and rules.
