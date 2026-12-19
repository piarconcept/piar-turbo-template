import { useCallback, useEffect, useState } from 'react';
import { readHttpClientError, type HttpClientError } from '@piar/infra-client-common-http';

export function useAccountsData<T>(load: () => Promise<T> | undefined) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<HttpClientError>();
  const [loading, setLoading] = useState(false);
  const [revision, setRevision] = useState(0);
  const retry = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    let current = true;
    const pending = load();
    setError(undefined);
    setLoading(Boolean(pending));

    if (!pending) {
      setData(undefined);
      return;
    }

    void pending.then(
      (result) => {
        if (!current) return;
        setData(result);
        setLoading(false);
      },
      (failure: unknown) => {
        if (!current) return;
        setData(undefined);
        setError(readHttpClientError(failure));
        setLoading(false);
      },
    );

    return () => {
      current = false;
    };
  }, [load, revision]);

  return { data, setData, error, loading, retry };
}
