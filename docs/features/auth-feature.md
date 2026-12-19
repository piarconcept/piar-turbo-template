# Backoffice authentication

The [backoffice BFF](../../apps/api/backoffice-bff/README.md) composes
[Auth](../../packages/features/auth/api/src/controllers/auth.controller.ts) with the same Account
port used by Accounts and Search.

| Route                        | Success | Contract                                                                                                                                 |
| ---------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /auth/login`           | 200     | Verify the password against the same row as the returned profile. Issue an access token and, with `rememberMe`, a refresh token.         |
| `POST /auth/refresh`         | 200     | Re-read the current account and return `account` alongside the new token and expiry fields.                                              |
| `POST /auth/register`        | 201     | Create an ordinary user. A local development exception is documented below.                                                              |
| `POST /auth/forgot-password` | 200     | Acknowledge every valid email identically. Delivery requires a product-specific integration.                                             |
| `PATCH /auth/roles`          | 200     | Require the current admin role and enforce the same [write policy](../architecture/fixes/account-write-consistency.md) as Account edits. |

## Provision the first administrator

Run the [database migrations](typeorm-migrations.md) first. On a trusted deployment host,
export `DATABASE_URL`, `ADMIN_EMAIL`, and `ADMIN_ACCOUNT_CODE` for the target installation. Supply a
unique password through standard input from a protected secret file or a secret manager. The command
accepts one line of at least 12 characters and at most 72 UTF-8 bytes.

```bash
pnpm turbo build --filter=@piar/infra-backend-repositories
pnpm --filter @piar/infra-backend-repositories bootstrap:admin < "$ADMIN_PASSWORD_FILE"
```

The [command](../../packages/infra/backend/repositories/src/account/bootstrap-admin.ts) creates a
new account only when no administrator exists. It never promotes an existing registration. Duplicate
code, duplicate email and repeated provisioning fail. Sign in to verify the account and remove
temporary secret material. Keep a second authorized administrator for recovery.

Only an explicit `APP_ENV=local` with `NODE_ENV` absent, `development` or `test` grants the first
local registration admin privileges. Both `production` and `prod` disable this exception.

## Sessions and limits

Use an independently generated `JWT_SECRET` of at least 32 characters. The BFF reads
`JWT_EXPIRES_IN` (default `1h`) and `JWT_REFRESH_EXPIRES_IN` (default `30d`) at provider startup.
Durations must be positive integers followed by `s`, `m`, `h`, or `d`. Tokens require the exact
token type, a UUID, a valid role and a future expiry. Older sessions missing these claims must sign
in again. A missing account or invalid token yields 401. A current non-admin receives 403 on admin
routes. Each protected request reloads the account.

Login has independent quotas per normalized email (5/minute and 20/15 minutes) and per source IP
(the global BFF limits). The default server observes the direct network peer, which may be the
NextAuth host. Only trust forwarded client IPs from an explicitly configured proxy. Configure
shared throttler storage before running multiple replicas.

[NextAuth](../../apps/client/backoffice/src/auth.ts) keeps refresh credentials out of the browser
session, updates identity and tokens together on renewal, and invalidates the session on renewal
failure. Logout clears the local session. Server-side revocation of individual refresh tokens
requires an additional session store. See the [security baseline](../security/README.md).
