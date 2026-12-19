# PIAR Monorepo Template

A production template by [Piar Concept](https://www.piarconcept.com) for Next.js clients, NestJS
backends for frontend (BFFs), and shared TypeScript packages. PostgreSQL with TypeORM is the
default persistence layer. This template powers piarconcept.com, outsidecanvas.com, Catalonia HC's
digital operating system, and client projects.

## Quick start

Use Node.js **24.22.1** ([.nvmrc](.nvmrc)) and pnpm **10.28.0**. The template uses Next.js
15.5.29, React 19.1, NestJS 11, and TypeScript 5.9.

```bash
nvm install
nvm use
pnpm install --frozen-lockfile
cp apps/api/web-bff/.env.example apps/api/web-bff/.env
cp apps/api/backoffice-bff/.env.example apps/api/backoffice-bff/.env
cp apps/client/web/.env.example apps/client/web/.env.local
cp apps/client/backoffice/.env.example apps/client/backoffice/.env.local
pnpm verify
```

Use the app READMEs to configure the local database URL, BFF URLs, and independent JWT and
NextAuth secrets. Export the migration connection as `DATABASE_URL` and run
`pnpm db:migrate` before starting the BFFs. See [PostgreSQL setup](docs/features/typeorm-migrations.md)
and [administrator provisioning](docs/features/auth-feature.md).

| App                                                 | Start                           | Local port |
| --------------------------------------------------- | ------------------------------- | ---------- |
| [Web](apps/client/web/README.md)                    | `pnpm dev:web`                  | 3000       |
| [Backoffice](apps/client/backoffice/README.md)      | `PORT=3001 pnpm dev:backoffice` | 3001       |
| [Web BFF](apps/api/web-bff/README.md)               | `pnpm dev:web-bff`              | 5010       |
| [Backoffice BFF](apps/api/backoffice-bff/README.md) | `pnpm dev:backoffice-bff`       | 5050       |

Use `pnpm build`, `pnpm typecheck`, `pnpm lint`, and `pnpm test` for individual checks. Use
`pnpm format` to format sources and `pnpm clean` for a fresh verification in an isolated copy.

Start with the [documentation index](docs/README.md). Follow the working Account feature in the
[architecture guide](docs/features/creating-features-guide.md). For a new product, answer the
[initial questions](docs/concept/initial-questions/README.md) before personalizing the template.

[Template page](https://www.piarconcept.com/resources/piar-turbo-template) ·
[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md) ·
[MIT License](LICENSE)
