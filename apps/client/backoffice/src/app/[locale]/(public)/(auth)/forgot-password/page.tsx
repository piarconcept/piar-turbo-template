'use client';

import { useState } from 'react';
import { HttpAuthRepository } from '@piar/auth-infra-client';
import { backofficeBaseUrl } from '@/lib/backoffice-http';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { KeyRound } from 'lucide-react';
import { AuthCard, AuthPage, Label, Input, Button, Text } from '@piar/ui-components';

/**
 * Forgot Password Page
 * Allows users to request a password reset link
 */
export default function ForgotPasswordPage() {
  const locale = useLocale();
  const t = useTranslations('auth.forgotPassword');
  const [state, setState] = useState<'idle' | 'pending' | 'accepted' | 'error'>('idle');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'pending') return;
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    setState('pending');
    try {
      const result = await new HttpAuthRepository(backofficeBaseUrl()).forgotPassword({ email });
      setState(result.success ? 'accepted' : 'error');
    } catch {
      setState('error');
    }
  }

  return (
    <AuthPage>
      <AuthCard
        title={t('title')}
        description={t('description')}
        icon={<KeyRound className="h-12 w-12 text-[var(--color-primary)]" />}
        footer={
          <div className="space-y-3">
            <Text as="p" variant="bodySmall">
              {t('rememberPassword')}{' '}
              <Button
                asChild
                variant="ghost"
                size="inline"
                className="px-0 text-[var(--color-primary)] hover:bg-transparent hover:underline"
              >
                <Link href={`/${locale}/login`}>
                  <Text as="span" variant="bodySmall" className="text-[var(--color-primary)]">
                    {t('backToLogin')}
                  </Text>
                </Link>
              </Button>
            </Text>
            <Text as="p" variant="bodySmall">
              {t('noAccount')}{' '}
              <Button
                asChild
                variant="ghost"
                size="inline"
                className="px-0 text-[var(--color-primary)] hover:bg-transparent hover:underline"
              >
                <Link href={`/${locale}/register`}>
                  <Text as="span" variant="bodySmall" className="text-[var(--color-primary)]">
                    {t('signUp')}
                  </Text>
                </Link>
              </Button>
            </Text>
          </div>
        }
      >
        <form onSubmit={submit} className="space-y-4">
          {state === 'accepted' && <p role="status">{t('accepted')}</p>}
          {state === 'error' && <p role="alert">{t('error')}</p>}
          <div>
            <Label htmlFor="email">{t('email')}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <Button disabled={state === 'pending'} type="submit" variant="primary" className="w-full">
            {t('submit')}
          </Button>
        </form>
      </AuthCard>
    </AuthPage>
  );
}
