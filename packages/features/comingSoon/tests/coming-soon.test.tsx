import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, SUPPORTED_LANGUAGES } from '@piar/messages';
import { expect, it } from 'vitest';
import { ComingSoon } from '../src/ComingSoon';

it.each(SUPPORTED_LANGUAGES)('renders the localized landing copy for %s', (locale) => {
  const { comingSoon } = getTranslations(locale);
  const html = renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} timeZone="UTC" messages={{ comingSoon }}>
      <ComingSoon />
    </NextIntlClientProvider>,
  );
  expect(html).toContain(comingSoon.title);
  expect(html).toContain(renderToStaticMarkup(comingSoon.subtitle));
});
