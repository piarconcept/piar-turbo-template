import { expect, it, vi } from 'vitest';
import {
  ContactSubmissionEntity,
  type ContactSubmissionPort,
  NotFoundError,
  ValidationError,
} from '@piar/domain-models';
import { ContactSubmissionRepositoryAdapter } from '../src';

it('validates new submissions before persistence and never updates original fields', async () => {
  const port = {
    create: vi.fn((x) => x),
    changeStatus: vi.fn().mockResolvedValue(null),
    delete: vi.fn().mockResolvedValue(false),
  };
  const adapter = new ContactSubmissionRepositoryAdapter(port as unknown as ContactSubmissionPort);
  const input = { name: 'Sam', email: 'sam@example.org', message: 'Hi', consent: true };
  await expect(adapter.create({ ...input, consent: false })).rejects.toBeInstanceOf(
    ValidationError,
  );
  expect(port.create).not.toHaveBeenCalled();
  const entity = await adapter.create(input);
  expect(entity).toBeInstanceOf(ContactSubmissionEntity);
  expect(entity.status).toBe('new');
  await expect(adapter.update({ id: entity.id, status: 'archived' })).rejects.toBeInstanceOf(
    NotFoundError,
  );
  expect(port.changeStatus).toHaveBeenCalledWith(entity.id, 'archived');
  await expect(adapter.delete(entity.id)).rejects.toBeInstanceOf(NotFoundError);
});
