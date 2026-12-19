# @piar/auth-infra-backend

`AuthRepository` uses `AccountPort`, the token service, validated durations and a request-scoped
actor reader. The [authentication module](../../api/src/modules/auth.module.ts) supplies these
dependencies. Password verification and atomic writes belong to the
[Account persistence adapter](../../../../infra/backend/repositories/src/account/repository.ts).
See [authentication](../../../../../docs/features/auth-feature.md) for configuration and behavior.
