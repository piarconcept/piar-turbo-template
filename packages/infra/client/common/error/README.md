# @piar/infra-client-common-error

Use `@piar/infra-client-common-error/shared` to validate a parsed BFF error with
`deserializeJsonError`. `formatErrorMessage` accepts a translation function.
The `/client` entry point exports `ErrorBoundary` and `useErrorHandler`.

Import `wrapServerAction` from `@piar/infra-client-common-error/server` for server actions.
It converts known errors through [the shared HTTP mapping](../../../common/http-errors/src/index.ts).
Logs and public failures exclude action arguments, raw exception messages, details and stacks.
Keep private values out of localization keys and custom error handlers.
