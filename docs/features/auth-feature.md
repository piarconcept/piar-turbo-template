# Backoffice authentication

The [backoffice BFF](../../apps/api/backoffice-bff/README.md) serves these routes through
[Auth](../../packages/features/auth/api/src/controllers/auth.controller.ts):

| Route                        | Behavior                                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST /auth/login`           | Verify credentials and issue an access JWT. Issue a refresh JWT when `rememberMe` is set.                                                  |
| `POST /auth/refresh`         | Verify the refresh token, reload the account, and refresh its session.                                                                     |
| `POST /auth/register`        | Create an account. The persistence adapter assigns the first account the admin role.                                                       |
| `POST /auth/forgot-password` | Return the same acknowledgement for every valid email. Delivery requires an adopter integration.                                           |
| `PATCH /auth/roles`          | Require an admin access JWT and a server-derived actor. Block self-demotion and enforce the last-admin invariant through the Account port. |

`JWT_SECRET` must be independently generated and at least 32 characters. `JWT_EXPIRES_IN`
defaults to `1h` and `JWT_REFRESH_EXPIRES_IN` to `30d`. Access routes reject refresh tokens.
Auth entry points have tighter rate limits than general BFF routes. Use explicit production CORS
origins. [Security baseline](../security/README.md)

The [NextAuth configuration](../../apps/client/backoffice/src/auth.ts) calls the BFF from the
credentials provider and refreshes the access token when it expires. A refresh failure invalidates
the session. Refresh tokens stay in the server-side session credentials. The browser session
contains the access token, account ID, email, and role.

[Middleware](../../apps/client/backoffice/src/middleware.ts) and the dashboard layout protect
private routes. Localized public routes include `/`, `/login`, `/register`,
`/forgot-password`, and `/unauthorized`. The dashboard requires the admin role and
`/profile` provides logout. See the [backoffice README](../../apps/client/backoffice/README.md)
for URL and secret configuration.
