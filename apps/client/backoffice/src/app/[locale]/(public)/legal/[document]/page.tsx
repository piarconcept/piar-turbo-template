import { notFound } from 'next/navigation';
import { getTranslations } from '@piar/messages';
import { LegalDocument } from '@piar/ui-components';

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string; document: string }>;
}) {
  const { locale, document } = await params;
  if (document !== 'privacy' && document !== 'terms' && document !== 'cookies') notFound();
  return <LegalDocument content={getTranslations(locale).legal[document]} />;
}
