import { expect, it, vi } from 'vitest';
import {
  DynamicPageEntity,
  type DynamicPagePort,
  NotFoundError,
  BusinessRuleViolationError,
} from '@piar/domain-models';
import { DynamicPageRepositoryAdapter } from '../src';

it('validates publication before writing and delegates an atomic patch with no pre-read', async () => {
  const port = {
    create: vi.fn((x) => x),
    update: vi.fn().mockResolvedValue(null),
    delete: vi.fn().mockResolvedValue(false),
  };
  const adapter = new DynamicPageRepositoryAdapter(port as unknown as DynamicPagePort);
  const input = { pageCode: 'HOME', slug: 'home', hero: { title: [] } };
  await expect(adapter.create({ ...input, status: 'published' })).rejects.toBeInstanceOf(
    BusinessRuleViolationError,
  );
  expect(port.create).not.toHaveBeenCalled();
  const page = await adapter.create(input);
  expect(page).toBeInstanceOf(DynamicPageEntity);
  expect(page).toMatchObject({ status: 'draft', showOnPublicWeb: false });
  await expect(adapter.update({ id: page.id, slug: 'new' })).rejects.toBeInstanceOf(NotFoundError);
  expect(port.update).toHaveBeenCalledWith(page.id, { slug: 'new' });
  await expect(adapter.delete(page.id)).rejects.toBeInstanceOf(NotFoundError);
});
