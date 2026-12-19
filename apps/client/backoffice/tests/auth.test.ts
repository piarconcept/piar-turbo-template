import { expect, it, vi } from 'vitest';
import { AccountEntity } from '@piar/domain-models';
import { loginDestination } from '../src/lib/login-destination';
import { refreshSession } from '../src/lib/refresh-session';

it('keeps internal callback paths, search and locale, with a safe dashboard fallback', () => {
  expect(loginDestination('/es/accounts/123?page=2', 'es')).toBe('/es/accounts/123?page=2');
  expect(loginDestination('/search?q=a', 'ca')).toBe('/ca/search?q=a');
  for (const candidate of [
    null,
    '//remote.invalid',
    'https://remote.invalid',
    '/unknown',
    '/en/login',
    '/ca/dashboard',
    '/api/auth',
  ]) {
    expect(loginDestination(candidate, 'es')).toBe('/es/dashboard');
  }
});

const token = {
  id: '1',
  email: 'a@example.org',
  role: 'admin',
  accessToken: 'old',
  refreshToken: 'session',
};
const renewed = { token: 'new', expiresAt: new Date(Date.now() + 60_000).toISOString() };
it('refreshes current role and email and rejects deleted or mismatched identities', async () => {
  const account = new AccountEntity({
    id: '1',
    accountCode: 'user',
    role: 'user',
    email: 'b@example.org',
  });
  const refresh = vi.fn(async () => ({ ...renewed, account }));
  expect(await refreshSession(token, { refresh })).toMatchObject({
    role: 'user',
    email: account.email,
    accessToken: 'new',
  });
  expect(await refreshSession({ ...token, id: '2' }, { refresh })).toBeNull();
  expect(
    await refreshSession(token, {
      refresh: async () => {
        throw new Error('removed');
      },
    }),
  ).toBeNull();
  expect(await refreshSession({ ...token, refreshExpiresAt: 0 }, { refresh })).toBeNull();
  expect(refresh).toHaveBeenCalledTimes(2);
});
