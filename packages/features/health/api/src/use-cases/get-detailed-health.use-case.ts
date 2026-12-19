import type { HealthStatus } from '@piar/health-configuration';

export type DatabaseProbe = () => Promise<unknown>;

export class GetDetailedHealthUseCase {
  private pending?: Promise<unknown>;

  constructor(
    private readonly probe: DatabaseProbe,
    private readonly timeoutMs = 2000,
  ) {}

  async execute(): Promise<HealthStatus> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let status: 'ok' | 'error' = 'ok';
    try {
      // Share a slow probe. Repeated readiness checks must not exhaust the connection pool.
      this.pending ??= this.probe().finally(() => {
        this.pending = undefined;
      });
      await Promise.race([
        this.pending,
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('Readiness timeout')), this.timeoutMs);
        }),
      ]);
    } catch {
      status = 'error';
    } finally {
      clearTimeout(timer);
    }
    return {
      status,
      timestamp: new Date().toISOString(),
      service: 'health-api',
      checks: [{ name: 'database', status }],
    };
  }
}
