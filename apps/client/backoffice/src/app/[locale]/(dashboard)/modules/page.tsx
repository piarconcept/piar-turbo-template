'use client';

import { useState } from 'react';
import { useBackofficeTranslations } from '@/lib/backofficeTranslations';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { DynamicForm, type DynamicFormValues } from '@piar/infra-client-dynamic-form';
import { FieldType, type EntityFieldsConfig } from '@piar/ui-fields';

const exampleConfig: EntityFieldsConfig<{ name: string; isActive: boolean; tags: string[] }> = {
  entityName: 'example',
  fields: [
    {
      key: 'name',
      type: FieldType.Text,
      label: 'modules.exampleName',
      required: true,
      ui: {
        placeholder: 'modules.examplePlaceholder',
      },
    },
    {
      key: 'isActive',
      type: FieldType.Boolean,
      label: 'modules.exampleActive',
      defaultValue: true,
    },
    {
      key: 'tags',
      type: FieldType.MultiSelect,
      label: 'modules.exampleTags',
      options: [
        { value: 'ui', label: 'UI' },
        { value: 'forms', label: 'modules.exampleForms' },
        { value: 'tables', label: 'modules.exampleTables' },
      ],
    },
  ],
};

export default function ModulesPage() {
  const t = useTranslations('modules');
  const params = useParams<{ locale: string }>();
  const locale = params?.locale ?? 'ca';

  const [example, setExample] = useState<DynamicFormValues>();
  const { t: translate } = useBackofficeTranslations();

  return (
    <div className="space-y-8">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-3xl font-bold text-[var(--color-secondary)]">{t('title')}</h1>
        <p className="mt-2 text-gray-600">{t('subtitle')}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
            {t('dynamicForm')}
          </h2>
          <p className="mt-2 text-gray-600">{t('dynamicFormDescription')}</p>

          <div className="mt-6">
            <DynamicForm
              config={exampleConfig}
              mode="create"
              t={(key) => (key.startsWith('modules.') ? t(key.slice(8)) : translate(key))}
              values={example}
              onSubmit={setExample}
            />
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
            {t('dynamicTable')}
          </h2>
          <p className="mt-2 text-gray-600">{t('dynamicTableDescription')}</p>

          <div className="mt-4 rounded-md bg-gray-50 p-4 text-sm text-gray-700">
            <p className="font-mono">
              GET /resource?page=1&amp;limit=10&amp;searchQuery=...&amp;filters=...
            </p>
          </div>

          <div className="mt-6">
            <Link
              href={`/${locale}/dashboard`}
              className="text-sm font-medium text-[var(--color-secondary)] hover:underline"
            >
              {t('backToDashboard')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
