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

`pnpm clean` formats repository files, removes generated artifacts, and runs `pnpm verify`.
Verification uses a scratch copy and the frozen lockfile. It checks runtime and dependency
alignment, security defaults, build, types, formatting, test policy, tooling tests, workspace
tests, lint, and worktree hygiene. [CI](../../.github/workflows/ci.yml) runs the same verification
on pushes to `main` and supports manual runs from a branch. PRs record the checks and limits.

## PostgreSQL integration

For Account persistence checks, provide `ACCOUNT_TEST_DATABASE_URL` for a throwaway local
PostgreSQL database. The suite creates and removes a uniquely named schema and skips when this
variable is absent.

```bash
ACCOUNT_TEST_DATABASE_URL=postgres://localhost/piar_test \
  pnpm turbo test --env-mode=loose --filter=@piar/infra-backend-repositories
```

For a backoffice smoke check, launch the BFF and client against an isolated development database,
register a first account, then sign in. Open `/<locale>/accounts`, change filters and page, open an
account, and save an edit. Verify `/api-docs` while the BFF is in development mode.
[Troubleshooting](../guides/troubleshooting.md)
