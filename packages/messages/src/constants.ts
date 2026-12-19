import type { SupportedLanguage } from '@piar/domain-models';
export { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@piar/domain-models';

/**
 * Default language
 */
export const DEFAULT_LANGUAGE: SupportedLanguage = 'ca';

/**
 * Language names
 */
export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  es: 'Español',
  ca: 'Català',
  en: 'English',
};
