'use client';

import { useCallback, useState } from 'react';
import type { AccountId, AccountsRepository } from '@piar/accounts-repository';
import { accountEntityFieldsConfig } from '@piar/ui-fields';
import { readHttpClientError } from '@piar/infra-client-common-http';
import { DynamicForm } from '@piar/infra-client-dynamic-form';
import { AsyncState, Button, Container, Text } from '@piar/ui-components';
import { accountErrorMessage } from './account-error-message';
import { readAccountForm } from './account-form-values';
import { useAccountsData } from './use-accounts-data';

const ownAccountConfig = {
  ...accountEntityFieldsConfig,
  fields: accountEntityFieldsConfig.fields.map((field) =>
    field.key === 'role' ? { ...field, editable: false } : field,
  ),
};

export interface AccountEditViewProps {
  id: AccountId;
  repository?: AccountsRepository;
  sessionLoading: boolean;
  isCurrentAccount: boolean;
  onDeleted: () => void;
  t: (key: string) => string;
}

export function AccountEditView({
  id,
  repository,
  sessionLoading,
  isCurrentAccount,
  onDeleted,
  t,
}: AccountEditViewProps) {
  const load = useCallback(() => repository?.getById(id), [repository, id]);
  const { data: account, setData, loading, error, retry } = useAccountsData(load);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();

  async function remove() {
    if (
      !repository ||
      isCurrentAccount ||
      deleting ||
      !window.confirm(t('dashboard.accounts.confirmDelete'))
    )
      return;

    setDeleting(true);
    setDeleteError(undefined);
    try {
      await repository.delete(id);
      onDeleted();
    } catch (failure) {
      setDeleteError(accountErrorMessage(readHttpClientError(failure), t));
    } finally {
      setDeleting(false);
    }
  }

  if (sessionLoading) {
    return (
      <AsyncState variant="loading" title={t('common.status.loading')} className="min-h-[60vh]" />
    );
  }

  return (
    <Container className="py-8 px-0" padding="none">
      <div className="mb-8">
        <Text as="h1" variant="h2">
          {t('dashboard.accounts.editTitle')}
        </Text>
        <Text as="p" variant="bodySmall" className="mt-2 text-gray-600">
          {t('fields.base.id.label')}: {id}
        </Text>
      </div>

      {isCurrentAccount && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {t('dashboard.accounts.selfDeleteNotice')}
        </div>
      )}

      {loading ? (
        <AsyncState variant="loading" title={t('common.status.loading')} />
      ) : error ? (
        <AsyncState
          variant="error"
          title={t('common.status.error')}
          description={accountErrorMessage(error, t)}
          actionLabel={t('common.actions.retry')}
          onAction={retry}
        />
      ) : account && repository ? (
        <DynamicForm
          mode="edit"
          config={isCurrentAccount ? ownAccountConfig : accountEntityFieldsConfig}
          values={account}
          t={t}
          onSubmit={async (values) => {
            try {
              const changes = readAccountForm(values, account);
              if (changes) setData(await repository.update(id, changes));
            } catch (failure) {
              throw new Error(accountErrorMessage(readHttpClientError(failure), t));
            }
          }}
        />
      ) : (
        <AsyncState variant="empty" title={t('common.general.notAvailable')} />
      )}

      {account && !isCurrentAccount && (
        <div className="mt-4 flex items-center justify-end gap-4">
          {deleteError && (
            <Text as="p" variant="bodySmall" role="alert">
              {deleteError}
            </Text>
          )}
          <Button type="button" variant="danger" disabled={deleting} onClick={() => void remove()}>
            {t('common.actions.delete')}
          </Button>
        </div>
      )}
    </Container>
  );
}
