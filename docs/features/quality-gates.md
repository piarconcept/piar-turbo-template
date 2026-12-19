# Development and verification

Use the single root pnpm workspace and internal `workspace:*` dependencies. Keep package names
under `@piar/*`, extend the root TypeScript config, and keep overrides in
[pnpm-workspace.yaml](../../pnpm-workspace.yaml). Use Node from [.nvmrc](../../.nvmrc) and pnpm
from [package.json](../../package.json). Framework resolution is checked by
`pnpm dependencies:check`, including Next, React, Nest, and Node type compatibility.

Turbo builds dependencies before their consumers. App tasks call
[prepare-workspace](../../scripts/prepare-workspace.mjs), which lets Turbo own the dependency build
when the app is already in the task graph. Call the root scripts to keep sibling apps from
rebuilding shared output concurrently.

```bash
pnpm turbo typecheck --filter=@piar/backoffice --filter=@piar/backoffice-bff
pnpm turbo test --filter=@piar/backoffice-bff --filter=@piar/infra-backend-repositories
pnpm clean
```

Use Vitest tests under `tests/` (or the app's existing test directory). Follow the
[test participation policy](../records/test-participation-policy.md). Keep normal tests free of
coverage flags and use `pnpm test:coverage` for coverage. The root ESLint config covers packages,
and apps extend it or their framework's config. Husky checks the runtime, formats staged files
with lint-staged, and validates Conventional Commit messages.

Run `pnpm format` explicitly before submitting changes. Both `pnpm clean` and `pnpm verify`
build a fresh copy from tracked and unignored sources, excluding local environment files. The
verification process never cleans the original checkout. It enforces runtime and dependency
alignment, frozen installation, security defaults, build, types, formatting, test participation,
tooling and workspace tests, lint, and unchanged Git status.

Use `pnpm artifacts:check` to preview recognized workspace outputs. The separate
`pnpm artifacts:clean` moves them to a recoverable directory under `.runtime/` and prints its
location. It requires a tracked workspace manifest, a matching build marker and no tracked files
in the output. Review the archive before discarding it.

[CI](../../.github/workflows/ci.yml) verifies PRs to `main` and `develop`, pushes to `main` and
manual runs. A separate job queries live dependency advisories. Record checks and any limitations
in the PR.

## PostgreSQL integration

CI provides an ephemeral PostgreSQL service and requires these tests. For the same check locally,
supply a disposable database where the test user may create schemas. Each suite removes its
own unique schema. Without the URL the database checks are skipped locally.

```bash
ACCOUNT_TEST_DATABASE_URL=postgres://localhost/piar_test REQUIRE_POSTGRES_TESTS=true pnpm clean
```

The [BFF smoke test](../../scripts/bff-postgres.test.mjs) uses built workspaces and the real
migration, provider modules, admin command, login, refresh, Account and Contact routes. Run
`pnpm build` first if invoking `pnpm test:scripts` directly with the database URL set.

For a manual browser check, launch the backoffice and its BFF against an isolated development database,
[provision an administrator](auth-feature.md), then sign in. Open `/<locale>/accounts`, change filters and page, open an
account, and save an edit. Verify `/api-docs` while the BFF is in development mode.
[Troubleshooting](../guides/troubleshooting.md)
