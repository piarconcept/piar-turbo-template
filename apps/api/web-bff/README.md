# Web BFF

This NestJS API serves the [public website](../../client/web/README.md). Copy `.env.example` to
`.env` here and set `DATABASE_URL` to a local PostgreSQL database. Set `WEB_CLIENT_URL` to
the website's exact origin in production. The default port is 5010 and `PORT` overrides it.

Apply [the database migrations](../../../docs/features/typeorm-migrations.md) first.

From the repository root, run `pnpm dev:web-bff`. Development OpenAPI is available at
`/api-docs`. See the [route map](../../../docs/features/bff-architecture.md).
