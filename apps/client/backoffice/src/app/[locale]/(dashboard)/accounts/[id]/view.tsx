'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { AccountEditView } from '@piar/accounts-react-presentation';
import { useAccountsRepository } from '@/hooks/useAccountsRepository';
import { useBackofficeTranslations } from '@/lib/backofficeTranslations';

export function AccountEditRoute({ id }: { id: string }) {
  const { data: session, status } = useSession();
  const repository = useAccountsRepository(session?.accessToken);
  const router = useRouter();
  const locale = useLocale();
  const { t } = useBackofficeTranslations();

  return (
    <AccountEditView
      id={id}
      repository={repository}
      sessionLoading={status === 'loading'}
      isCurrentAccount={session?.user?.id === id}
      onDeleted={() => router.push(`/${locale}/accounts`)}
      t={t}
    />
  );
}
