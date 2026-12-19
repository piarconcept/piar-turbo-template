'use client';

import { signOut } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { pruneFormDrafts } from '@piar/infra-client-dynamic-form';
import { LogOut } from 'lucide-react';
import { Button } from '@piar/ui-components';

/**
 * Logout Button Component
 * Triggers NextAuth signOut and redirects to login page
 */
export function LogoutButton() {
  const locale = useLocale();
  const t = useTranslations('common.nav');
  const handleLogout = async () => {
    pruneFormDrafts();
    await signOut({ redirectTo: `/${locale}/login` });
  };

  return (
    <Button onClick={handleLogout} variant="secondary" className="flex items-center gap-2">
      <LogOut className="w-4 h-4" />
      <span>{t('logout')}</span>
    </Button>
  );
}
