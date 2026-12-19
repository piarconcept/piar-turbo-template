/**
 * Supported languages in the application
 */
export const SUPPORTED_LANGUAGES = ['es', 'ca', 'en'] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
