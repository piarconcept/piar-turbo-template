import { useTranslations } from 'next-intl';

export type BackofficeTranslator = (key: string) => string;

export function useBackofficeTranslations() {
  const tCommon = useTranslations('common');
  const tFields = useTranslations('fields');
  const tDashboard = useTranslations('dashboard');

  const resolveFrom = (translator: typeof tCommon, ...keys: string[]): string | undefined => {
    const key = keys.find((candidate) => translator.has(candidate));
    return key ? translator(key) : undefined;
  };

  const t: BackofficeTranslator = (key) => {
    // Literal labels from field config should be displayed as-is.
    if (!key.includes('.')) {
      return key;
    }

    if (key.startsWith('common.')) {
      const stripped = key.replace('common.', '');
      return resolveFrom(tCommon, stripped, key) ?? key;
    }

    if (key.startsWith('fields.')) {
      const stripped = key.replace('fields.', '');
      return resolveFrom(tFields, key, stripped) ?? key;
    }

    if (key.startsWith('dashboard.')) {
      const stripped = key.replace('dashboard.', '');
      return resolveFrom(tDashboard, stripped, key) ?? key;
    }

    // Unprefixed domain keys like `options.account.role.admin.label`.
    return resolveFrom(tFields, key) ?? key;
  };

  const errorMessage = ({ i18nKey }: { i18nKey?: string }) =>
    tCommon(i18nKey && !i18nKey.includes('.') && tCommon.has(i18nKey) ? i18nKey : 'server_error');

  return { t, tCommon, tFields, tDashboard, errorMessage };
}
