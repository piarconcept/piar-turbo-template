# @piar/auth-configuration

`IAuthRepository` defines the requests and responses shared by the
[HTTP client](../infra/client/README.md) and [server](../infra/backend/README.md).
`LoginResponse` contains an account and a session. `RefreshSessionResponse` extends the session
with the updated account. A role command includes only `userId` and `role`.
See [authentication](../../../../docs/features/auth-feature.md) for authorization and provisioning.
