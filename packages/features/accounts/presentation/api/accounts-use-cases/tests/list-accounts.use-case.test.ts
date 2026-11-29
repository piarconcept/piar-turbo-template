import { expect, it, vi } from 'vitest';
import { ListAccountsUseCase } from '../src';

it('cleans search text without changing paging or allowed filter input', async () => {
  const list = vi.fn().mockResolvedValue({ rows: [], total: 0 });
  const useCase = new ListAccountsUseCase({
    list,
    getById: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  });
  const filters = { role: 'admin' };

  await useCase.execute({ page: 2, limit: 3, searchQuery: '  piar  ', filters });

  expect(list).toHaveBeenCalledWith({ page: 2, limit: 3, searchQuery: 'piar', filters });
});
