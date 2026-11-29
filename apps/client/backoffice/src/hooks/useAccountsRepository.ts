'use client';

import { useMemo } from 'react';
import { HttpClient } from '@piar/infra-client-common-http';
import { ReactAccountsRepositoryAdapter } from '@piar/react-accounts-repository-adapter';

export function useAccountsRepository(accessToken?: string) {
  const baseUrl =
    process.env.NEXT_PUBLIC_BACKOFFICE_BFF_URL ??
    (process.env.NODE_ENV !== 'production' ? 'http://localhost:5050' : undefined) ??
    (typeof window !== 'undefined' ? window.location.origin : '');

  return useMemo(() => {
    if (!accessToken) return undefined;
    const http = new HttpClient(baseUrl.replace(/\/$/, ''));
    http.setBearerToken(accessToken);
    return new ReactAccountsRepositoryAdapter(http);
  }, [accessToken, baseUrl]);
}
