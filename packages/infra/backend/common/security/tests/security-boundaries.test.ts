import { describe, expect, it, vi } from 'vitest';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { AdminGuard } from '../src/guards/admin.guard';
import { JwtAuthGuard } from '../src/guards/jwt-auth.guard';
import { resolveAllowedOrigins } from '../src/origin/allowed-origins';
import { JwtService } from '@nestjs/jwt';
import { JwtTokenService } from '../src/jwt/jwt-token.service';

function contextFor(request: Record<string, unknown>) {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as never;
}

describe('authorization guards', () => {
  it('rejects anonymous requests', async () => {
    const tokenService = { verify: vi.fn() } as unknown as JwtTokenService;

    await expect(
      new JwtAuthGuard(tokenService, vi.fn()).canActivate(contextFor({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a regular user from an administrator route', () => {
    const guard = new AdminGuard();

    expect(() => guard.canActivate(contextFor({ user: { role: 'user' } }))).toThrow(
      ForbiddenException,
    );
  });

  it('allows an administrator after authentication', () => {
    const guard = new AdminGuard();

    expect(guard.canActivate(contextFor({ user: { role: 'admin' } }))).toBe(true);
  });
});

describe('CORS origin policy', () => {
  it('requires an explicit production origin', () => {
    expect(() => resolveAllowedOrigins(undefined, [], true)).toThrow('explicit CORS origin');
  });

  it('rejects wildcard and localhost production origins', () => {
    expect(() => resolveAllowedOrigins('https://*.example.com', [], true)).toThrow('wildcards');
    expect(() => resolveAllowedOrigins('http://localhost:3000', [], true)).toThrow(
      'not allowed in production',
    );
  });

  it('deduplicates exact origins', () => {
    expect(
      resolveAllowedOrigins('https://app.example.com,https://app.example.com/', [], true),
    ).toEqual(['https://app.example.com']);
  });
});

describe('signed token claims', () => {
  const jwt = new JwtService({ secret: 'test-secret-with-more-than-thirty-two-characters' });
  const issuer = new JwtTokenService(jwt);
  const claims = {
    accountId: 'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA',
    role: 'admin',
    tokenType: 'access',
  } as const;

  it('accepts a signed access token only at the intended boundary', async () => {
    const token = issuer.sign(claims, { expiresIn: 30 });
    await expect(issuer.verify(token, 'access')).resolves.toMatchObject({
      accountId: claims.accountId.toLowerCase(),
    });
    await expect(issuer.verify(token, 'refresh')).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it.each([
    { tokenType: undefined },
    { role: 'other' },
    { accountId: 'invalid' },
    { exp: 1 },
    { exp: undefined },
  ])('rejects invalid claims and missing or expired expiry: %o', async (override) => {
    const raw = { ...claims, exp: Math.floor(Date.now() / 1000) + 60, ...override };
    const filtered = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined));
    await expect(issuer.verify(jwt.sign(filtered), 'access')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('maps malformed token errors to a generic 401', async () => {
    await expect(issuer.verify('wrong', 'access')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
