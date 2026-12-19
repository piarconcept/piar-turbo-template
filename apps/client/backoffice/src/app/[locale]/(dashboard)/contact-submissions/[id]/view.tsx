'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import type { ContactSubmissionEntityProps } from '@piar/domain-models';
import { contactSubmissionEntityFieldsConfig } from '@piar/ui-fields';
import { DynamicForm } from '@piar/infra-client-dynamic-form';
import { AsyncState, Button, Container, Text } from '@piar/ui-components';
import { contactStatusCommand } from '@/lib/form-commands';
import { useDynamicFormResource } from '@/hooks/useDynamicFormResource';
import { useBackofficeTranslations } from '@/lib/backofficeTranslations';

export function ContactSubmissionDetailView({ id }: { id: string }) {
  const { data: session, status } = useSession();
  const params = useParams();
  const router = useRouter();
  const locale = params.locale as string;
  const { t, tCommon, tDashboard, errorMessage } = useBackofficeTranslations();

  const { entity, save, remove, error, loading, findById } =
    useDynamicFormResource<ContactSubmissionEntityProps>({
      path: '/contact-submissions',
      accessToken: session?.accessToken,
      id,
    });

  if (status === 'loading') {
    return (
      <div className="min-h-[60vh]">
        <AsyncState variant="loading" title={tCommon('status.loading')} className="min-h-[60vh]" />
      </div>
    );
  }

  const resolvedErrorMessage = (() => {
    if (!error) return null;
    return errorMessage(error);
  })();

  return (
    <Container className="py-8 px-0" padding="none">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Text as="h1" variant="h2">
            {`${tCommon('actions.view')} ${tDashboard('nav.contactSubmissions')}`}
          </Text>
          <Text as="p" variant="bodySmall" className="mt-2 text-gray-600">
            ID: {id}
          </Text>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link href={`/${locale}/contact-submissions`}>{tCommon('actions.back')}</Link>
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={async () => {
              if (!window.confirm(tCommon('general.confirmDelete'))) return;
              const deleted = await remove();
              if (deleted) {
                router.push(`/${locale}/contact-submissions`);
              }
            }}
          >
            {tCommon('actions.delete')}
          </Button>
        </div>
      </div>

      {loading ? (
        <AsyncState variant="loading" title={tCommon('status.loading')} />
      ) : resolvedErrorMessage ? (
        <AsyncState
          variant="error"
          title={tCommon('status.error')}
          description={resolvedErrorMessage}
          actionLabel={tCommon('actions.retry')}
          onAction={() => {
            void findById();
          }}
        />
      ) : !entity ? (
        <AsyncState variant="empty" title={tCommon('general.notAvailable')} />
      ) : (
        <DynamicForm
          mode="edit"
          config={contactSubmissionEntityFieldsConfig}
          values={entity}
          t={t}
          onSubmit={async (values) => {
            await save(() => contactStatusCommand(values));
          }}
        />
      )}
    </Container>
  );
}
