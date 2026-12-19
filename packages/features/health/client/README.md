# Health client

`@piar/health-client` exports `HttpHealthRepository`, `useHealth`, `useMultipleHealth`,
`useHealthPolling`, `HealthBadge` and `HealthCard`. Pass the complete endpoint URL to the
hooks or components. Choose `/health` for liveness and `/health/detailed` for readiness.
The hooks also accept an injected `IHealthRepository`.
