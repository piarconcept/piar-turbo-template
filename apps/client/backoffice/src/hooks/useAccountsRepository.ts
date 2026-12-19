'use client';

import { useMemo } from 'react';
import { ReactAccountsRepositoryAdapter } from '@piar/react-accounts-repository-adapter';
import { backofficeHttp } from '@/lib/backoffice-http';

export function useAccountsRepository(accessToken?: string) {
  return useMemo(
    () =>
      accessToken ? new ReactAccountsRepositoryAdapter(backofficeHttp(accessToken)) : undefined,
    [accessToken],
  );
}
