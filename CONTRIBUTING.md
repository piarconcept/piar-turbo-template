# Contributing

Thanks for contributing to the PIAR monorepo template.

## Quick Start

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Run verification:
   ```bash
   pnpm clean
   ```

## Commit Convention

This repository uses Conventional Commits (enforced by commitlint):

```
<type>(<scope>): <short summary>
```

Common types:

- `feat`: new feature
- `fix`: bug fix
- `chore`: tooling or maintenance
- `docs`: documentation only
- `refactor`: refactor without behavior change
- `test`: add or update tests

Examples:

```
feat(ui): add button variants
fix(api): handle missing auth token
docs(readme): document commit convention
```

## Code Style

- Format with Prettier: `pnpm format`
- Lint with ESLint: `pnpm lint`
- Typecheck: `pnpm typecheck`
- Final cleanup and verification: `pnpm clean`

## Tests

- Run all tests: `pnpm test`
- Coverage: `pnpm test:coverage -- --run`

## Documentation and pull requests

Use the [documentation index](docs/README.md) to update the guide that owns the changed behavior.
Keep recoverable operational failures in [troubleshooting](docs/guides/troubleshooting.md).
Open a focused PR with setup or migration implications and the checks run. Use
[development and verification](docs/features/quality-gates.md) for the final gate.
