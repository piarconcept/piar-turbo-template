# Shared UI and styling

Use [@piar/ui-components](../../packages/ui/components/src) for reusable visual building blocks,
[@piar/layout](../../packages/ui/layout) for shared layouts, and feature presentations to bind UI
to state and actions. Atoms represent primitives, molecules combine a few primitives, and organisms
solve larger recurring UI needs. Place labels, descriptions, and states in
[@piar/messages](../../packages/messages/src), with message types and English, Spanish, and Catalan
values. Keep app navigation, authentication, and URL handling in the app.

## Dynamic forms and tables

[Domain fields](../../packages/domain/fields/src) defines field types, groups, display metadata,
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
