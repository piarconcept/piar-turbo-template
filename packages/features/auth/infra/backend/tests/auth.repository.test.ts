import { describe, expect, it, vi } from 'vitest';
import { AccountEntity, type AccountPort } from '@piar/domain-models';
import type { JwtTokenService } from '@piar/infra-backend-common-security';
import { AuthRepository, resolveAuthConfig } from '../src';

const account = new AccountEntity({
  id: 'admin-1',
  accountCode: 'ADMIN',
  email: 'admin@example.test',
  role: 'admin',
});

function setup(actor?: string, environment: NodeJS.ProcessEnv = {}) {
  const port = {
    authenticate: vi.fn().mockResolvedValue(account),
    getByEmail: vi.fn(),
    getById: vi.fn().mockResolvedValue(account),
    update: vi.fn().mockResolvedValue(account),
    create: vi.fn().mockResolvedValue(account),
  };
  const tokens = {
    sign: vi.fn().mockReturnValue('token'),
    verify: vi.fn().mockResolvedValue({ accountId: account.id }),
  };
  const repository = new AuthRepository(
    port as unknown as AccountPort,
    tokens as unknown as JwtTokenService,
    resolveAuthConfig(environment),
    () => actor,
  );
  return { port, tokens, repository };
}

describe('AuthRepository', () => {
  it.each([null, { id: 'account-1' }])(
    'returns the same forgot-password response regardless of account existence',
    async (existing) => {
      const { port, repository } = setup();
      port.getByEmail.mockResolvedValue(existing);
      await expect(repository.forgotPassword({ email: 'person@example.com' })).resolves.toEqual({
        success: true,
        message:
          'Request received. Recovery instructions depend on the configured delivery provider.',
      });
      expect(port.getByEmail).not.toHaveBeenCalled();
    },
  );

  it('rejects role changes without a server-derived actor', async () => {
    const { repository, port } = setup();
    await expect(repository.updateUserRole({ userId: 'account-1', role: 'user' })).rejects.toThrow(
      'Authenticated administrator context is required',
    );
    expect(port.getById).not.toHaveBeenCalled();
    expect(port.update).not.toHaveBeenCalled();
  });

  it('blocks administrator self-demotion', async () => {
    const { repository, port } = setup('admin-1');
    await expect(repository.updateUserRole({ userId: 'ADMIN-1', role: 'user' })).rejects.toThrow(
      'Administrators cannot demote their own account',
    );
    expect(port.update).not.toHaveBeenCalled();
  });

  it('binds role changes to the verified administrator', async () => {
    const { repository, port } = setup('admin-1');
    await repository.updateUserRole({ userId: 'user-2', role: 'user' });
    expect(port.update).toHaveBeenCalledWith('user-2', { role: 'user' }, { actorId: 'admin-1' });
  });

  it('issues a session only for the identity verified with the password', async () => {
    const { repository, port, tokens } = setup(undefined, {
      JWT_EXPIRES_IN: '5m',
      JWT_REFRESH_EXPIRES_IN: '1d',
    });
    const credentials = {
      email: 'admin@example.test',
      password: 'test-password',
      rememberMe: true,
    };
    const result = await repository.login(credentials);
    expect(port.authenticate).toHaveBeenCalledWith(credentials.email, credentials.password);
    expect(port.getByEmail).not.toHaveBeenCalled();
    expect(tokens.sign).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ accountId: account.id, tokenType: 'access' }),
      { expiresIn: 300 },
    );
    expect(tokens.sign).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ accountId: account.id, tokenType: 'refresh' }),
      { expiresIn: 86400 },
    );
    const issuedAt = tokens.sign.mock.calls[0][0].iat;
    expect(Date.parse(result.session.expiresAt)).toBe((issuedAt + 300) * 1000);
    expect(result.session.refreshExpiresAt).toBe(new Date((issuedAt + 86400) * 1000).toISOString());
    port.authenticate.mockResolvedValue(null);
    await expect(repository.login(credentials)).rejects.toHaveProperty(
      'code',
      'INVALID_CREDENTIALS',
    );
    expect(tokens.sign).toHaveBeenCalledTimes(2);
  });

  it('refreshes current account data and rejects a deleted account', async () => {
    const { repository, port, tokens } = setup();
    const updated = account.withProfile({ email: 'changed@example.test', role: 'user' });
    port.getById.mockResolvedValueOnce(updated).mockResolvedValueOnce(null);
    const request = { refreshToken: 'test-refresh' };
    const result = await repository.refresh(request);
    expect(tokens.verify).toHaveBeenCalledWith('test-refresh', 'refresh');
    expect(result.account).toBe(updated);
    expect(tokens.sign).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'user', email: updated.email }),
      expect.any(Object),
    );
    await expect(repository.refresh(request)).rejects.toHaveProperty('code', 'INVALID_CREDENTIALS');
  });

  it.each([
    [{}, false],
    [{ APP_ENV: 'local', NODE_ENV: 'development' }, true],
    [{ APP_ENV: 'local', NODE_ENV: 'production' }, false],
    [{ APP_ENV: 'local', NODE_ENV: 'prod' }, false],
    [{ APP_ENV: 'staging' }, false],
  ] as const)('uses explicit local provisioning only in development: %o', async (env, local) => {
    const { repository, port } = setup(undefined, env);
    await repository.register({
      accountCode: account.accountCode,
      email: 'admin@example.test',
      password: 'test-password',
    });
    expect(port.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: undefined }),
      'test-password',
      local,
    );
  });

  it('validates duration settings after environment loading', () => {
    expect(resolveAuthConfig({})).toEqual({
      accessSeconds: 3600,
      refreshSeconds: 2592000,
      localBootstrap: false,
    });
    expect(() => resolveAuthConfig({ JWT_EXPIRES_IN: '0h' })).toThrow('JWT_EXPIRES_IN');
    expect(() => resolveAuthConfig({ JWT_REFRESH_EXPIRES_IN: 'bad' })).toThrow(
      'JWT_REFRESH_EXPIRES_IN',
    );
  });
});
