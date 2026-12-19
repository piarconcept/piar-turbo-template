'use client';

import { useCallback, useEffect, useState } from 'react';
import { readHttpClientError, type HttpClientError } from '@piar/infra-client-common-http';

interface Result<T> {
  request: () => Promise<T>;
  data?: T;
  error?: HttpClientError;
}

/** Never expose the previous query or session while the current request is pending. */
export function useLatestRequest<T>(request?: () => Promise<T>) {
  const [result, setResult] = useState<Result<T>>();
  const [revision, setRevision] = useState(0);
  const retry = useCallback(() => {
    setResult(undefined);
    setRevision((value) => value + 1);
  }, []);

  useEffect(() => {
    let current = true;
    if (!request) return;
    void request().then(
      (data) => {
        if (current) setResult({ request, data });
      },
      (reason) => {
        if (current) setResult({ request, error: readHttpClientError(reason) });
      },
    );
    return () => {
      current = false;
    };
  }, [request, revision]);

  const active = request && result?.request === request ? result : undefined;
  function replace(next: { data: T } | { error: HttpClientError }) {
    if (request)
      setResult((current) => (current?.request === request ? { request, ...next } : current));
  }
  return {
    replace,
    data: active?.data,
    error: active?.error,
    loading: Boolean(request && !active),
    retry,
  };
}
