import { beforeEach, expect, it, vi } from 'vitest';
import { AccountEntity } from '@piar/domain-models';
import { HttpAuthRepository } from '../src';

const client = vi.hoisted(() => ({ post: vi.fn(), patch: vi.fn(), setBearerToken: vi.fn() }));
vi.mock('@piar/infra-client-common-http', () => ({
  HttpClient: class {
    post = client.post;
    patch = client.patch;
    setBearerToken = client.setBearerToken;
  },
}));

const account = { id: 'admin', accountCode: 'ADMIN', role: 'admin', email: 'admin@example.test' };
beforeEach(() => vi.clearAllMocks());

it('returns the neutral server acknowledgement without claiming delivery', async () => {
  const acknowledgement = { success: true, message: 'Request accepted.' };
  client.post.mockResolvedValue(acknowledgement);
  await expect(
    new HttpAuthRepository('https://example.test').forgotPassword({ email: account.email }),
  ).resolves.toEqual(acknowledgement);
  expect(client.post).toHaveBeenCalledWith('/auth/forgot-password', { email: account.email });
});

it('refreshes identity alongside the session and strips unknown profile fields', async () => {
  client.post.mockResolvedValue({
    token: 'new-access',
    expiresAt: '2026-01-03T00:00:00Z',
    account: { ...account, privateField: 'not public' },
  });
  const result = await new HttpAuthRepository('https://example.test').refresh({
    refreshToken: 'refresh',
  });
  expect(result.token).toBe('new-access');
  expect(result.account).toBeInstanceOf(AccountEntity);
  expect(result.account).toMatchObject(account);
  expect(result.account).not.toHaveProperty('privateField');
});

it('requires a bearer and projects only the allowed role command', async () => {
  const payload = { userId: account.id, role: 'admin' as const, actorAccountId: 'untrusted' };
  await expect(
    new HttpAuthRepository('https://example.test').updateUserRole(payload),
  ).rejects.toThrow('administrator session');
  expect(client.patch).not.toHaveBeenCalled();
  client.patch.mockResolvedValue({ account });
  await new HttpAuthRepository('https://example.test', 'access').updateUserRole(payload);
  expect(client.setBearerToken).toHaveBeenCalledWith('access');
  expect(client.patch).toHaveBeenCalledWith('/auth/roles', { userId: account.id, role: 'admin' });
});
