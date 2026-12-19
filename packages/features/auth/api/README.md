# @piar/auth-api

`AuthModule.register([AccountRepositoryProviderModule])` composes the authentication controller,
its use cases and the security module. The app supplies global validation and throttling.
See [authentication](../../../../docs/features/auth-feature.md) for routes, provisioning and configuration.
The [HTTP tests](../../../../apps/api/backoffice-bff/test/accounts-http.test.ts) exercise real Nest
routes and generated OpenAPI metadata.
