import { describe, expect, it, vi } from 'vitest';
import { GetDetailedHealthUseCase } from '../src/use-cases/get-detailed-health.use-case';

describe('readiness', () => {
  it('reports the configured dependency, suppresses driver errors and recovers', async () => {
    const probe = vi
      .fn()
      .mockRejectedValueOnce(new Error('private database details'))
      .mockResolvedValueOnce([]);
    const health = new GetDetailedHealthUseCase(probe);
    expect(await health.execute()).toEqual({
      status: 'error',
      timestamp: expect.any(String),
      service: 'health-api',
      checks: [{ name: 'database', status: 'error' }],
    });
    expect(await health.execute()).toMatchObject({
      status: 'ok',
      checks: [{ name: 'database', status: 'ok' }],
    });
  });
  it('bounds response time and shares one outstanding probe', async () => {
    const probe = vi.fn(() => new Promise<never>(() => {}));
    const health = new GetDetailedHealthUseCase(probe, 10);
    const results = await Promise.all([health.execute(), health.execute()]);
    expect(results.map((x) => x.status)).toEqual(['error', 'error']);
    expect(probe).toHaveBeenCalledTimes(1);
  });
});
