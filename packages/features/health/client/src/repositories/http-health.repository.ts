import type { IHealthRepository, HealthStatus } from '@piar/health-configuration';

function isHealthStatus(value: unknown): value is HealthStatus {
  if (!value || typeof value !== 'object') return false;
  const { status, service, timestamp, checks, version } = value as Partial<HealthStatus>;
  return (
    (status === 'ok' || status === 'error' || status === 'degraded') &&
    typeof service === 'string' &&
    typeof timestamp === 'string' &&
    Number.isFinite(Date.parse(timestamp)) &&
    (version === undefined || typeof version === 'string') &&
    (checks === undefined ||
      (Array.isArray(checks) &&
        checks.every(
          (check) =>
            check &&
            typeof check.name === 'string' &&
            (check.status === 'ok' || check.status === 'error') &&
            (check.message === undefined || typeof check.message === 'string'),
        )))
  );
}

export class HttpHealthRepository implements IHealthRepository {
  getHealth(serviceUrl: string): Promise<HealthStatus> {
    return this.getHealthWithTimeout(serviceUrl, 5000);
  }

  async getHealthWithTimeout(serviceUrl: string, timeout: number): Promise<HealthStatus> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(serviceUrl, { signal: controller.signal });
      // Readiness failures still carry structured checks in the 503 response.
      if (response.ok || response.status === 503) {
        const data: unknown = await response.json();
        if (isHealthStatus(data) && (response.ok || data.status === 'error')) return data;
      }
    } catch {
      // Do not surface transport details or response bodies to the UI.
    } finally {
      clearTimeout(timeoutId);
    }
    return {
      status: 'error',
      timestamp: new Date().toISOString(),
      service: serviceUrl,
      checks: [
        {
          name: 'connection',
          status: 'error',
          message: controller.signal.aborted ? 'Request timeout' : 'Health check failed',
        },
      ],
    };
  }
}
