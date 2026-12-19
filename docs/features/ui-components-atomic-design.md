# Shared UI and styling

Use [@piar/ui-components](../../packages/ui/components/src) for reusable visual building blocks,
[@piar/layout](../../packages/ui/layout) for shared layouts, and feature presentations to bind UI
to state and actions. Atoms represent primitives, molecules combine a few primitives, and organisms
solve larger recurring UI needs. Place labels, descriptions, and states in
[@piar/messages](../../packages/messages/src), with message types and English, Spanish, and Catalan
values. Keep app navigation, authentication, and URL handling in the app.

## Dynamic forms and tables

[UI fields](../../packages/ui/fields/src) defines field types, groups, display metadata,
and UI validation. [Dynamic form contracts](../../packages/domain/dynamic-form/src) define paginated
queries and results. [DynamicForm and DynamicTable](../../packages/infra/client/dynamic-form/src)
render the metadata. The [table HTTP helper](../../packages/infra/client/dynamic-table/src)
serializes paging, search, filters, and sort to the BFF query string. Implement bounded queries in
the repository and validate client input again in the BFF. Use the Account
[list view](../../packages/features/accounts/presentation/client/accounts-react-presentation/src/accounts-list-view.tsx)
and [edit view](../../packages/features/accounts/presentation/client/accounts-react-presentation/src/account-edit-view.tsx)
as examples.

## Tailwind CSS v4

Use the shared [theme CSS](../../packages/ui/config/tailwind.css) and
[PostCSS config](../../packages/ui/config/postcss.config.mjs). Both clients import
`@piar/ui-config/tailwind.css`. PostCSS scans from the repository root so it finds utility classes
in shared packages. Use theme tokens to keep typography and colors consistent. Avoid constructing
class names at runtime. Use the app's Next.js `transpilePackages` for shared packages that
require transpilation. [Troubleshooting](../guides/troubleshooting.md)

## Editing and drafts

Use `@piar/ui-fields` for field labels, groups and controls. Type each configuration against its
entity and reference the domain constants for shared limits. Keep transport validation in the API.
Field permissions only describe presentation. The server must authorize every operation.

Map a read model to an explicit write command. For example, [Contact and Dynamic Page](../../apps/client/backoffice/src/lib/form-commands.ts)
omit system fields, and [Account](../../packages/features/accounts/presentation/client/accounts-react-presentation/src/account-form-values.ts)
sends changed fields plus the version read by the editor. Reject failed submissions so the form
keeps the edit available for retry. Use `mode="view"` for read-only rendering.

Drafts default to off. Account and Contact stay in memory. Dynamic Page opts in to a fixed list
of non-sensitive scalar changes in session storage. Keys include the operator and a fresh login
identifier. Drafts expire after 30 minutes and are removed on successful save, logout or a change
of login. Never add credentials, personal information or free-form page content to that list.

Run `pnpm --filter @piar/ui-fields typecheck` and `pnpm --filter @piar/ui-fields test` to check field
keys and the English, Spanish and Catalan dictionaries. The form and table workspaces test read-only
rendering, validation, draft handling and URL round trips.
