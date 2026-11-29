# Backends for frontend

Each NestJS app composes the capabilities required by its Next.js client. BFFs own runtime
configuration, global guards and validation, and API composition. Feature workspaces own their
controllers and operation implementations. Use separate modules where the public and admin
surfaces expose different operations.

| BFF                                                                  | Client                                               | Routes                                                                                 |
| -------------------------------------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [Backoffice BFF](../../apps/api/backoffice-bff/README.md), port 5050 | [Backoffice](../../apps/client/backoffice/README.md) | `/health`, `/auth/*`, `/accounts`, `/search`, `/contact-submissions`, `/dynamic-pages` |
| [Web BFF](../../apps/api/web-bff/README.md), port 5010               | [Web](../../apps/client/web/README.md)               | `GET /health`, `POST /contact-submissions`, `GET /dynamic-pages/slug/:slug`            |

Both BFFs serve Swagger at `/api-docs` in development. Use `JWT-auth` as the named bearer scheme.
Keep DTOs and response metadata on real feature routes. Public reads of dynamic pages are scoped
through the public feature API. Backoffice search uses the Account persistence port and returns
links to the matching account records.

| Accounts endpoint      | Expected success                                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /accounts`        | `200` with `{ rows, total }`. Supports `page`, `limit`, `searchQuery`, `sortKey`, `sortDirection`, and JSON `filters`. The repository caps page size at 100. |
| `GET /accounts/:id`    | `200` with the public profile                                                                                                                                |
| `PATCH /accounts/:id`  | `200` with the updated public profile                                                                                                                        |
| `DELETE /accounts/:id` | `204` with no body                                                                                                                                           |

Backoffice account routes require an admin JWT. Invalid payloads return `400`, missing credentials
return `401`, and insufficient permissions or an unsafe self-action return `403`. Account
operations return `404` for missing rows, `409` for conflicting emails or codes, and `422` when
an administrator removal would leave none.

Use the application errors exported by [domain models](../../packages/domain/models/src/errors).
BFF filters convert them to stable error codes, HTTP status, and optional localization keys.
Unexpected errors get a safe response with a correlation identifier. Keep private context out
of response bodies and logs. Use the shared HTTP client to preserve structured client errors.
[Security baseline](../security/README.md) · [Authentication](auth-feature.md)
