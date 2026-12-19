import { getTranslations } from '@piar/messages';
import { type ReactNode } from 'react';
import { Layout, publicHeaderConfig, publicFooterConfig } from '@piar/layout';

/**
 * Auth Layout - Uses public layout for authentication pages
 * This maintains visual consistency with the main website
 */
export default async function AuthLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const { legal, auth } = getTranslations(locale);
  const routes = [
    { href: '/legal/terms', label: legal.index.termsLabel },
    { href: '/legal/privacy', label: legal.index.privacyLabel },
    { href: '/legal/cookies', label: legal.index.cookiesLabel },
  ];

  return (
    <Layout
      config={{
        type: 'public',
        header: {
          ...publicHeaderConfig,
          navigation: [
            {
              routes: [
                { href: '/login', label: auth.login.submit },
                { href: '/register', label: auth.login.signUp },
              ],
            },
          ],
          actions: { showUserMenu: false },
        },
        footer: { ...publicFooterConfig, sections: [{ title: legal.index.title, routes }] },
      }}
      locale={locale}
    >
      {children}
    </Layout>
  );
}
