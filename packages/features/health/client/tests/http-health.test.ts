import { afterEach, expect, it, vi } from 'vitest';
import { HttpHealthRepository } from '../src/repositories/http-health.repository';

const client = new HttpHealthRepository();
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('preserves readiness errors and rejects malformed or contradictory responses', async () => {
  const failed = {
    service: 'api',
    status: 'error',
    timestamp: new Date().toISOString(),
    checks: [{ name: 'database', status: 'error' }],
  };
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(Response.json(failed, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ ...failed, status: 'ok' }, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ status: 'ok' }))
      .mockRejectedValueOnce(new Error('private network details')),
  );
  expect(await client.getHealth('/health/detailed')).toEqual(failed);
  for (let i = 0; i < 3; i++) {
    expect(await client.getHealth('/health')).toMatchObject({
      status: 'error',
      checks: [{ name: 'connection', message: 'Health check failed' }],
    });
  }
});

it('keeps the timeout active while reading the body', async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_, { signal }: RequestInit) => ({
      ok: true,
      json: () =>
        new Promise((_, reject) =>
          signal?.addEventListener('abort', () => reject(new Error('abort'))),
        ),
    })),
  );
  const response = client.getHealthWithTimeout('/health', 100);
  await vi.advanceTimersByTimeAsync(100);
  expect(await response).toMatchObject({
    status: 'error',
    checks: [{ message: 'Request timeout' }],
  });
  expect(vi.getTimerCount()).toBe(0);
});
