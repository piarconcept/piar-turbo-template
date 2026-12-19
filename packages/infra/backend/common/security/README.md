# @piar/infra-backend-common-security

The [Auth module](../../../../features/auth/api/src/modules/auth.module.ts) registers
`SecurityModule` with a secret factory and a module exporting `AccountPort`.
`JwtAuthGuard` verifies access claims and reloads the actor. Run it before `AdminGuard`.
The [authentication guide](../../../../../docs/features/auth-feature.md) documents the token
contract. BFFs use `loadBffConfiguration` for environment, port and origin validation and
`readListQuery` to validate list parameters against an endpoint-specific allowlist.
