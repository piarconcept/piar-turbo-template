import type { HealthStatus, IHealthRepository } from '@piar/health-configuration';
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { HttpHealthRepository } from '../repositories/http-health.repository';

const defaultRepository = new HttpHealthRepository();

function useChecks(urls: string[], repository: IHealthRepository, intervalMs?: number) {
  const [statuses, setStatuses] = useState<HealthStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const request = useRef(0);
  const key = JSON.stringify(urls);
  const services = useMemo<string[]>(() => JSON.parse(key), [key]);
  const refetch = useCallback(async () => {
    const current = ++request.current;
    setError(null);
    setLoading(true);
    try {
      const result = await Promise.all(
        services.map((url) => repository.getHealthWithTimeout(url, 5000)),
      );
      if (current === request.current) setStatuses(result);
    } catch (reason) {
      if (current !== request.current) return;
      setError(reason instanceof Error ? reason : new Error('Health check failed'));
      setStatuses([]);
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, [repository, services]);

  useEffect(() => {
    setStatuses([]);
    void refetch();
    const timer = intervalMs && intervalMs > 0 ? setInterval(refetch, intervalMs) : undefined;
    return () => {
      request.current++;
      clearInterval(timer);
    };
  }, [refetch, intervalMs]);

  return { statuses, loading, error, refetch };
}

export function useMultipleHealth(
  serviceUrls: string[],
  repository: IHealthRepository = defaultRepository,
) {
  const state = useChecks(serviceUrls, repository);
  return {
    ...state,
    isAllHealthy: state.statuses.length > 0 && state.statuses.every((s) => s.status === 'ok'),
    hasError: Boolean(state.error) || state.statuses.some((s) => s.status === 'error'),
  };
}

export function useHealth(
  serviceUrl: string,
  repository: IHealthRepository = defaultRepository,
  intervalMs?: number,
) {
  const { statuses, ...state } = useChecks([serviceUrl], repository, intervalMs);
  const status = statuses[0] ?? null;
  return { ...state, status, isHealthy: status?.status === 'ok' };
}

export function useHealthPolling(
  serviceUrl: string,
  intervalMs = 30000,
  repository?: IHealthRepository,
) {
  return useHealth(serviceUrl, repository, intervalMs);
}
