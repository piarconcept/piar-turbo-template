import { describe, expect, it, vi } from 'vitest';
import { AccountEntity, assertAnotherAdminExists, type AccountPort } from '@piar/domain-models';
import { NestAccountsRepositoryAdapter } from '../src';

const account = new AccountEntity({
  id: 'admin',
  accountCode: 'ADMIN',
  email: 'admin@example.test',
  role: 'admin',
});

function setup(actor?: string) {
  const port = {
    list: vi.fn().mockResolvedValue({ rows: [account], total: 1 }),
    getById: vi.fn().mockResolvedValue(account),
    update: vi.fn().mockResolvedValue(account),
    delete: vi.fn().mockResolvedValue(true),
  };
  return {
    port,
    repository: new NestAccountsRepositoryAdapter(port as unknown as AccountPort, () => actor),
  };
}

describe('Nest accounts repository', () => {
  it('lists with a role filter and returns an explicit public profile', async () => {
    const { port, repository } = setup();
    const row = Object.assign(new AccountEntity(account), { passwordHash: 'server-only' });
    port.list.mockResolvedValue({ rows: [row], total: 1 });

    const result = await repository.list({
      page: 2,
      limit: 5,
      filters: { role: 'admin', unused: 'value' },
    });

    expect(port.list).toHaveBeenCalledWith({ page: 2, limit: 5, filters: { role: 'admin' } });
    expect(result).toEqual({
      rows: [
        {
          id: account.id,
          accountCode: account.accountCode,
          email: account.email,
          role: account.role,
          createdAt: account.createdAt.toISOString(),
          updatedAt: account.updatedAt.toISOString(),
        },
      ],
      total: 1,
    });
  });

  it('allows an administrator to edit their own email and rejects self-demotion and self-delete', async () => {
    const { port, repository } = setup(account.id);
    await expect(repository.update(account.id, { email: null })).resolves.toHaveProperty(
      'id',
      account.id,
    );
    expect(port.update).toHaveBeenCalledWith(
      account.id,
      {
        accountCode: undefined,
        email: null,
        role: undefined,
      },
      { actorId: account.id },
    );
    await expect(repository.update(account.id, { role: 'user' })).rejects.toHaveProperty(
      'reason',
      'account_cannot_demote_self',
    );
    await expect(repository.delete(account.id)).rejects.toHaveProperty(
      'reason',
      'account_cannot_delete_self',
    );
    expect(port.update).toHaveBeenCalledTimes(1);
    expect(port.delete).not.toHaveBeenCalled();
  });

  it('requires a trusted actor for writes and maps absent rows to 404', async () => {
    const anonymous = setup();
    await expect(anonymous.repository.update(account.id, {})).rejects.toHaveProperty(
      'code',
      'FORBIDDEN',
    );
    const { port, repository } = setup('actor');
    port.getById.mockResolvedValue(null);
    port.update.mockResolvedValue(null);
    port.delete.mockResolvedValue(false);

    await expect(repository.getById(account.id)).rejects.toHaveProperty('code', 'NOT_FOUND');
    await expect(repository.update(account.id, {})).rejects.toHaveProperty('code', 'NOT_FOUND');
    await expect(repository.delete(account.id)).rejects.toHaveProperty('code', 'NOT_FOUND');
  });

  it('preserves the error from the atomic last-admin check', async () => {
    const { port, repository } = setup('actor');
    port.delete.mockImplementation(async () => assertAnotherAdminExists(false));
    await expect(repository.delete(account.id)).rejects.toHaveProperty(
      'reason',
      'account_last_admin_required',
    );
  });
});
