import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { useMultipleHealth, useHealth } from '../src/hooks/use-health';

afterEach(cleanup);

it('recovers after rejection and does not report success while loading', async () => {
  const repo = {
    getHealth: vi.fn(),
    getHealthWithTimeout: vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ status: 'ok' }),
  };
  const { result, rerender } = renderHook((url: string) => useHealth(url, repo), {
    initialProps: 'first',
  });
  expect(result.current.isHealthy).toBe(false);
  await waitFor(() => expect(result.current.error?.message).toBe('offline'));
  expect(result.current.loading).toBe(false);
  rerender('second');
  await waitFor(() => expect(result.current.isHealthy).toBe(true));
  expect(result.current.error).toBeNull();
});

it('refreshes only when URLs change and ignores stale response data', async () => {
  let finish!: (value: unknown) => void;
  const repo = {
    getHealth: vi.fn(),
    getHealthWithTimeout: vi
      .fn()
      .mockReturnValueOnce(
        new Promise((resolve) => {
          finish = resolve;
        }),
      )
      .mockResolvedValue({ service: 'second', status: 'ok' }),
  };
  const { result, rerender } = renderHook((urls: string[]) => useMultipleHealth(urls, repo), {
    initialProps: ['first'],
  });
  rerender(['first']);
  rerender(['second']);
  await waitFor(() => expect(result.current.statuses[0]?.service).toBe('second'));
  finish({ service: 'first', status: 'error' });
  await Promise.resolve();
  expect(result.current.statuses[0].service).toBe('second');
  expect(repo.getHealthWithTimeout).toHaveBeenCalledTimes(2);
});
