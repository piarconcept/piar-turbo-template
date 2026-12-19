import { expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import middleware from '../src/middleware';

it('forwards a distinct CSP nonce to the renderer and browser on each localized request', () => {
  const policies = ['en', 'es', 'ca'].map((locale) => {
    const response = middleware(new NextRequest(`https://www.example.org/${locale}/legal/cookies`));
    const policy = response.headers.get('content-security-policy');
    expect(response.headers.get('x-middleware-request-content-security-policy')).toBe(policy);
    expect(policy).toMatch(/script-src 'self' 'nonce-[^']+'/);
    expect(policy).not.toMatch(/script-src [^;]*'unsafe-inline'/);
    return policy;
  });
  expect(new Set(policies).size).toBe(3);
});
