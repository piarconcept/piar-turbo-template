import { getRequestConfig } from 'next-intl/server';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, getTranslations } from '@piar/messages';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = SUPPORTED_LANGUAGES.find((language) => language === requested) ?? DEFAULT_LANGUAGE;
  return { locale, messages: getTranslations(locale) };
});
