import { buildContentSecurityPolicy } from './app/headers';
import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@piar/messages';

const intlMiddleware = createMiddleware({
  locales: [...SUPPORTED_LANGUAGES],
  defaultLocale: DEFAULT_LANGUAGE,
  localeDetection: true,
  localePrefix: 'always',
});

const publicPaths = new Set(['/', '/login', '/register', '/forgot-password', '/unauthorized']);

export default async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === '/api' || pathname.startsWith('/api/')) return NextResponse.next();

  // next-intl forwards these request headers to Next's renderer for hydration scripts.
  const policy = buildContentSecurityPolicy(btoa(crypto.randomUUID()));
  request.headers.set('Content-Security-Policy', policy);
  const response = intlMiddleware(request);
  response.headers.set('Content-Security-Policy', policy);
  if (response.headers.has('location')) return response;

  const [, locale, ...parts] = pathname.split('/');
  const path = '/' + parts.filter(Boolean).join('/');
  // Only inspect the Auth.js cookie here. The server layout refreshes the session
  // and checks the role. The API independently authorizes every operation.
  if (path === '/legal' || path.startsWith('/legal/')) return response;
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    secureCookie: (process.env.NEXTAUTH_URL || request.url).startsWith('https:'),
  });
  const active = token?.expiresAt !== undefined && token.expiresAt > Date.now();
  if (publicPaths.has(path)) {
    if (active && path !== '/unauthorized') {
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
    }
    return response;
  }

  if (!active && !token?.refreshToken) {
    const login = new URL(`/${locale}/login`, request.url);
    login.searchParams.set('callbackUrl', pathname + search);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next|.*\\..*).*)'],
};
