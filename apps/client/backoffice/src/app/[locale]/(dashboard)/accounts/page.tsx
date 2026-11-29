'use client';

import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { AccountsListView } from '@piar/accounts-react-presentation';
import type { SupportedLanguage } from '@piar/messages';
import type { DynamicQuery } from '@piar/domain-dynamic-form';
import { useAccountsRepository } from '@/hooks/useAccountsRepository';
import { useDynamicTableQuery } from '@/hooks/useDynamicTableQuery';
import { useBackofficeTranslations } from '@/lib/backofficeTranslations';

const initialQuery: DynamicQuery = {
  page: 1,
  limit: 10,
  filters: {},
  sort: { key: 'accountCode', direction: 'asc' },
};

export default function AccountsPage() {
  const { data: session, status } = useSession();
  const repository = useAccountsRepository(session?.accessToken);
  const locale = useLocale() as SupportedLanguage;
  const { t } = useBackofficeTranslations();
  const { query, onQueryChange } = useDynamicTableQuery(initialQuery);

  return (
    <AccountsListView
      repository={repository}
      sessionLoading={status === 'loading'}
      locale={locale}
      query={query}
      onQueryChange={onQueryChange}
      accountHref={(id) => `/${locale}/accounts/${id}`}
      t={t}
    />
  );
}
