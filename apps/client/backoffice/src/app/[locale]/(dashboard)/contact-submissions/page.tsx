'use client';

import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { Mail } from 'lucide-react';
import type { SupportedLanguage } from '@piar/messages';
import { Container, Text } from '@piar/ui-components';
import { contactSubmissionEntityFieldsConfig } from '@piar/ui-fields';
import { DynamicTable, type FilterDefinition } from '@piar/infra-client-dynamic-form';
import { useDynamicTableResource } from '@/hooks/useDynamicTableResource';
import { useBackofficeTranslations } from '@/lib/backofficeTranslations';

const initialQuery = {
  page: 1,
  limit: 10,
  filters: {},
  sort: { key: 'createdAt', direction: 'desc' },
} as const;

export default function ContactSubmissionsPage() {
  const { data: session, status } = useSession();

  const locale = useLocale() as SupportedLanguage;
  const { t, tCommon, tDashboard, errorMessage } = useBackofficeTranslations();

  const { query, onQueryChange, rows, total, loading, error, refetch } = useDynamicTableResource({
    path: '/contact-submissions',
    accessToken: session?.accessToken,
    initialQuery,
  });

  const filters: FilterDefinition[] = [
    {
      key: 'status',
      label: 'fields.contactSubmission.status.label',
      type: 'select',
      options: [
        { value: 'new', label: 'options.contactSubmission.status.new.label' },
        { value: 'archived', label: 'options.contactSubmission.status.archived.label' },
      ],
    },
  ];

  const resolvedErrorMessage = (() => {
    if (!error) return null;
    return errorMessage(error);
  })();

  return (
    <Container className="py-8 px-0" padding="none">
      <div className="mb-4 flex items-center gap-3">
        <Mail className="h-8 w-8 text-[var(--color-secondary)]" />
        <Text as="h1" variant="h2">
          {tDashboard('nav.contactSubmissions')}
        </Text>
      </div>

      <DynamicTable
        config={contactSubmissionEntityFieldsConfig}
        locale={locale}
        columns={[{ key: 'name' }, { key: 'email' }, { key: 'status' }, { key: 'createdAt' }]}
        rows={rows}
        total={total}
        query={query}
        searchKeys={['name', 'email']}
        filters={filters}
        loading={loading || status === 'loading'}
        error={resolvedErrorMessage}
        onRetry={refetch}
        t={t}
        onQueryChange={onQueryChange}
        rowActions={(row) => [
          {
            label: tCommon('actions.view'),
            href: `/${locale}/contact-submissions/${row.id}`,
          },
        ]}
      />
    </Container>
  );
}
