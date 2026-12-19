import type { NextRequest } from 'next/server';
import { buildContentSecurityPolicy } from './app/headers';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@piar/messages';
import createMiddleware from 'next-intl/middleware';

const intlMiddleware = createMiddleware({
  locales: [...SUPPORTED_LANGUAGES],
  defaultLocale: DEFAULT_LANGUAGE,
  localeDetection: true,
  localePrefix: 'always',
});

export default function middleware(request: NextRequest) {
  // next-intl forwards these request headers to Next's renderer for hydration scripts.
  const policy = buildContentSecurityPolicy(btoa(crypto.randomUUID()));
  request.headers.set('Content-Security-Policy', policy);
  const response = intlMiddleware(request);
  response.headers.set('Content-Security-Policy', policy);
  return response;
}

export const config = {
  matcher: ['/((?!_next|.*\\..*|api).*)'],
};
