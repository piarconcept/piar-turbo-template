# Feature architecture

Account is the runnable reference for new features. PostgreSQL and TypeORM are the default for
persistence. Other database adapters can implement the same domain ports.

```text
packages/
├── domain/models/src/entities/account/
│   ├── account.props.ts
│   ├── account.entity.ts
│   ├── account.rules.ts
│   ├── account.port.ts
│   └── index.ts
├── infra/backend/repositories/src/account/
│   ├── orm.entity.ts
│   ├── factory.ts
│   ├── repository.ts
│   ├── provider.module.ts
│   └── index.ts
└── features/accounts/
    ├── repository/                                 @piar/accounts-repository
    ├── infrastructure/
    │   ├── react-accounts-repository-adapter/         @piar/react-accounts-repository-adapter
    │   └── nest-accounts-infrastructure-nest-adapter/ @piar/nest-accounts-infrastructure-nest-adapter
    └── presentation/
        ├── api/
        │   ├── accounts-use-cases/                  @piar/accounts-use-cases
        │   └── accounts-nest-presentation/          @piar/accounts-nest-presentation
        └── client/accounts-react-presentation/       @piar/accounts-react-presentation
```

| Boundary                                                                                                                     | Responsibility                                                                                                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Domain](../../packages/domain/models/src/entities/account/index.ts)                                                         | One folder per entity. The constructor checks rules that apply on creation and rehydration. Keep entity values and rules in the folder and genuinely shared IDs in [domain common](../../packages/domain/models/src/common). Use pure TypeScript.     |
| [PostgreSQL repository](../../packages/infra/backend/repositories/src/account/index.ts)                                      | The ORM entity owns the database representation. The factory maps the row to the domain class. The repository implements the domain port, performs bounded queries, and controls atomic writes. The provider module binds the port to the adapter.    |
| [Feature repository](../../packages/features/accounts/repository/src/index.ts)                                               | The shared operation contract for React and Nest. The public Account profile is an explicit set of fields with ISO date strings.                                                                                                                      |
| [React adapter](../../packages/features/accounts/infrastructure/react-accounts-repository-adapter/src/index.ts)              | Encodes requests to the API and decodes its public responses.                                                                                                                                                                                         |
| [Nest adapter](../../packages/features/accounts/infrastructure/nest-accounts-infrastructure-nest-adapter/src/index.ts)       | Implements the feature contract through domain ports, applies operation-specific rules, and serializes the public profile.                                                                                                                            |
| [Use cases](../../packages/features/accounts/presentation/api/accounts-use-cases/src/index.ts)                               | One class per operation with `execute` and colocated input and output types. Coordinate the operation through the feature contract.                                                                                                                   |
| [Nest presentation](../../packages/features/accounts/presentation/api/accounts-nest-presentation/src/accounts.controller.ts) | Guards, routes, runtime HTTP input validation, and Swagger DTOs. Include the real response schema and status.                                                                                                                                         |
| [React presentation](../../packages/features/accounts/presentation/client/accounts-react-presentation/src/index.ts)          | View state, actions, and composition of shared forms, tables, and UI. Keep reusable visual components in `packages/ui/components`, translations in `packages/messages`, and cross-feature utilities in `packages/features/common` as they are needed. |

## Follow an Account edit

1. The [backoffice Account route](<../../apps/client/backoffice/src/app/[locale]/(dashboard)/accounts/[id]/view.tsx>)
   injects its authenticated repository and navigation into the React view. The view reads the
   profile with `getById` and submits changed fields and the original `expectedUpdatedAt` version through `update`.
2. The React adapter sends `PATCH /accounts/{id}`. The Nest controller requires a JWT and admin
   role from the current database record. The [update DTO](../../packages/features/accounts/presentation/api/accounts-nest-presentation/src/dto/update-account.dto.ts)
   checks HTTP shapes and lengths before `UpdateAccountUseCase.execute` calls the feature port.
3. The Nest adapter derives the actor from the verified request. The domain policy permits self-editing and prevents self-demotion. The adapter asks `AccountPort.update` to apply the profile patch.
4. The PostgreSQL adapter checks the actor and version under the write lock, constructs the entity, applies the patch,
   checks uniqueness and [administrator write consistency](../architecture/fixes/account-write-consistency.md),
   and commits. An omitted email is unchanged. A null email clears the stored value. Authentication
   hashes stay in the persistence adapter.
5. The Nest adapter returns the public profile. The React adapter decodes it and updates the view.
   List requests preserve paging, sorting, search, and role filters. A successful delete returns
   `204` with an empty body. See the [BFF route map](bff-architecture.md).

Use [shared list types](../../packages/domain/models/src/entities/base/base.port.ts) and
[parse the HTTP query](../../packages/infra/backend/common/security/src/list-query.ts) with an
explicit sort and filter allowlist. Define field labels and controls in
[UI fields](../../packages/ui/fields/src). Domain errors carry codes and reasons. The
[transport mapping](../../packages/infra/common/http-errors/src/index.ts) owns public messages
and HTTP statuses. Keep Nest, React, TypeORM, Swagger and translation catalogs outside the domain.

## Add or migrate a feature

1. Define the use cases and app surfaces. Put entity invariants in the domain, HTTP payload
   constraints at the HTTP boundary, and cross-row checks in the transaction that writes the rows.
2. Add the workspace leaves the feature actually uses. Each leaf has a scoped package manifest,
   a `src/index.ts` entry point, a TypeScript config that extends the
   [root config](../../tsconfig.base.json), and build, typecheck, lint, and test scripts as
   applicable. The [pnpm workspace](../../pnpm-workspace.yaml) already discovers nested leaves.
   Declare direct internal dependencies with `workspace:*`. Refresh the lockfile with `pnpm install`.
3. Wire the provider and presentation in the owning app. Apps supply routes, environment, trusted
   request context, and concrete adapters. Keep other consumers working when migrating a port.
4. Verify the changed boundaries, including invalid input, authorization, response shape, and
   conflicts where applicable. Review the generated OpenAPI for touched routes. Run filtered
   Turbo tasks for the changed packages and finish with `pnpm clean`.
   [Development and verification](quality-gates.md)
