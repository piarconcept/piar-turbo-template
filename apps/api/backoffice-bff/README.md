# Backoffice BFF

This NestJS API serves the [backoffice client](../../client/backoffice/README.md).
Copy `.env.example` to `.env` here and set `DATABASE_URL` to a local PostgreSQL database.
Generate an independent `JWT_SECRET` with `openssl rand -base64 48`. Set
`BACKOFFICE_CLIENT_URL` to the client's exact origin in production. The default port is
5050 and `PORT` overrides it.

Apply [the database migrations](../../../docs/features/typeorm-migrations.md) first.

From the repository root:

```bash
pnpm dev:backoffice-bff
pnpm turbo test --filter=@piar/backoffice-bff
```

Development OpenAPI is available at `/api-docs`. See the
[route map](../../../docs/features/bff-architecture.md),
[Auth guide](../../../docs/features/auth-feature.md), and
[Account example](../../../docs/features/creating-features-guide.md).
