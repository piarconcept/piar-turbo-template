'use client';

import { useCallback } from 'react';
import type { AccountId, AccountsRepository } from '@piar/accounts-repository';
import type { DynamicQuery } from '@piar/domain-dynamic-form';
import { accountEntityFieldsConfig } from '@piar/domain-fields';
import { DynamicTable } from '@piar/infra-client-dynamic-form';
import type { SupportedLanguage } from '@piar/messages';
import { Container, Text } from '@piar/ui-components';
import { User } from 'lucide-react';
import { accountErrorMessage } from './account-error-message';
import { useAccountsData } from './use-accounts-data';

export interface AccountsListViewProps {
  repository?: AccountsRepository;
  sessionLoading: boolean;
  locale: SupportedLanguage;
  query: DynamicQuery;
  onQueryChange: (query: DynamicQuery) => void;
  accountHref: (id: AccountId) => string;
  t: (key: string) => string;
}

export function AccountsListView({
  repository,
  sessionLoading,
  locale,
  query,
  onQueryChange,
  accountHref,
  t,
}: AccountsListViewProps) {
  const load = useCallback(() => repository?.list(query), [repository, query]);
  const { data, error, loading, retry } = useAccountsData(load);

  const rows =
    data?.rows.map((row) => ({
      ...row,
      role: row.role ? t(`options.account.role.${row.role}.label`) : undefined,
    })) ?? [];

  return (
    <Container className="py-8 px-0" padding="none">
      <div className="mb-4 flex items-center gap-3">
        <User className="h-8 w-8 text-[var(--color-secondary)]" />
        <Text as="h1" variant="h2">
          {t('dashboard.nav.accounts')}
        </Text>
      </div>

      <DynamicTable
        config={accountEntityFieldsConfig}
        locale={locale}
        columns={[
          { key: 'accountCode', label: 'fields.account.accountCode.label' },
          { key: 'email', label: 'fields.account.email.label' },
          { key: 'role', label: 'fields.account.role.label' },
          { key: 'updatedAt', label: 'fields.base.updatedAt.label' },
        ]}
        rows={rows}
        total={data?.total ?? 0}
        query={query}
        loading={loading || sessionLoading}
        error={error ? accountErrorMessage(error, t) : null}
        onRetry={retry}
        searchKeys={['accountCode', 'email']}
        filters={[
          {
            key: 'role',
            label: 'fields.account.role.label',
            type: 'select',
            options: [
              { value: 'admin', label: t('options.account.role.admin.label') },
              { value: 'user', label: t('options.account.role.user.label') },
            ],
          },
        ]}
        t={t}
        onQueryChange={onQueryChange}
        rowActions={(row) => [
          { label: t('common.actions.edit'), href: accountHref(String(row.id)) },
        ]}
      />
    </Container>
  );
}
