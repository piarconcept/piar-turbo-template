import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import { getTranslations } from '@piar/messages';
import { LegalDocument } from '@piar/ui-components';

export default async function TermsPage() {
  const locale = await getLocale();
  const { legal } = getTranslations(locale);
  const content = legal.terms;
  return (
    <LegalDocument content={content}>
      <Link href={`/${locale}/legal`}>{content.backToLegalLabel ?? legal.index.title}</Link>
    </LegalDocument>
  );
}
