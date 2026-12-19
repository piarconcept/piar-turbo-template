# Health API

Both Nest BFFs register `HealthModule` with a database probe. `GET /health` checks process
liveness. `GET /health/detailed` checks PostgreSQL readiness and returns 503 when the probe fails
or exceeds two seconds. A slow probe is shared while it is outstanding. Neither endpoint returns
driver errors. No cache probe is advertised.
