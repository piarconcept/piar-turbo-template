'use client';

import { useState } from 'react';
import { backofficeBaseUrl } from '@/lib/backoffice-http';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ACCOUNT_CODE_RULES } from '@piar/domain-models';
import { HttpAuthRepository } from '@piar/auth-infra-client';
import { AuthCard, AuthPage, Label, Input, Button, Checkbox, Text } from '@piar/ui-components';

/**
 * Register Page
 * User registration page with the same layout as the main website
 */
export default function RegisterPage() {
  const t = useTranslations('auth.register');
  const router = useRouter();
  const locale = useLocale();
  const tFields = useTranslations('fields');

  const [accountCode, setAccountCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!ACCOUNT_CODE_RULES.pattern.test(accountCode)) {
      setError(tFields('validation.account.accountCode'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }

    if (!acceptTerms) {
      setError(t('termsRequired'));
      return;
    }

    setIsLoading(true);
    try {
      const response = await new HttpAuthRepository(backofficeBaseUrl()).register({
        accountCode,
        email,
        password,
      });
      if (response.account) {
        router.push(`/${locale}/login`);
      } else {
        setError(t('error'));
      }
    } catch {
      setError(t('error'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthPage>
      <AuthCard
        title={t('title')}
        footer={
          <>
            <Text as="span" variant="bodySmall">
              {t('haveAccount')}{' '}
            </Text>
            <Button
              asChild
              variant="ghost"
              size="inline"
              className="px-0 text-[var(--color-primary)] hover:bg-transparent hover:underline"
            >
              <Link href={`/${locale}/login`}>
                <Text as="span" variant="bodySmall" className="text-[var(--color-primary)]">
                  {t('signIn')}
                </Text>
              </Link>
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3">
              <Text as="p" variant="bodySmall" className="text-red-600">
                {error}
              </Text>
            </div>
          )}

          <div>
            <Label htmlFor="accountCode" required>
              {t('accountCode')}
            </Label>
            <Input
              id="accountCode"
              minLength={ACCOUNT_CODE_RULES.minLength}
              maxLength={ACCOUNT_CODE_RULES.maxLength}
              type="text"
              placeholder="ACC-001"
              value={accountCode}
              onChange={(e) => setAccountCode(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <Label htmlFor="email" required>
              {t('email')}
            </Label>
            <Input
              id="email"
              type="email"
              maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <Label htmlFor="password" required>
              {t('password')}
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <Label htmlFor="confirmPassword" required>
              {t('confirmPassword')}
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div className="flex items-start">
            <Checkbox
              id="terms"
              required
              wrapperClassName="items-start"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              disabled={isLoading}
            />
            <Label htmlFor="terms" className="ml-2 text-sm font-normal text-gray-600">
              <Text as="span" variant="bodySmall" className="text-gray-600">
                {t('acceptTerms')}{' '}
              </Text>
              <Button
                asChild
                variant="ghost"
                size="inline"
                className="px-0 text-[var(--color-primary)] hover:bg-transparent hover:underline"
              >
                <Link href={`/${locale}/legal/terms`}>
                  <Text as="span" variant="bodySmall" className="text-[var(--color-primary)]">
                    {t('termsAndConditions')}
                  </Text>
                </Link>
              </Button>
            </Label>
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={isLoading}>
            {isLoading ? t('loading') : t('submit')}
          </Button>
        </form>
      </AuthCard>
    </AuthPage>
  );
}
