'use client';

import { SessionProvider as NextAuthSessionProvider, useSession } from 'next-auth/react';
import { useEffect, type ReactNode } from 'react';
import { pruneFormDrafts } from '@piar/infra-client-dynamic-form';

function DraftCleanup() {
  const { data, status } = useSession();
  useEffect(() => {
    if (status !== 'loading') pruneFormDrafts(data?.draftScope);
  }, [data?.draftScope, status]);
  return null;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  return (
    <NextAuthSessionProvider>
      <DraftCleanup />
      {children}
    </NextAuthSessionProvider>
  );
}
