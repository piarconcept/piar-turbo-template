import { HttpClient } from '@piar/infra-client-common-http';
import { submitFormCommand } from '../src/lib/submit-form-command';

import { expect, it, vi } from 'vitest';
import {
  contactStatusCommand,
  createPageCommand,
  updatePageCommand,
  pageDraft,
} from '../src/lib/form-commands';

const page = {
  pageCode: 'home',
  slug: 'home',
  hero: { title: [{ language: 'en', value: 'Home' }] },
  status: 'draft',
} as const;

it('only sends contact status, even with display and historic draft fields', () => {
  expect(
    contactStatusCommand({ id: '1', name: 'A', email: 'a@example.org', status: 'archived' }),
  ).toEqual({ status: 'archived' });
  expect(() => contactStatusCommand({ status: 'not-supported' })).toThrow();
});

it('builds typed page updates and excludes read-only fields from client requests', () => {
  const values = { ...page, id: '1', createdAt: '2026', updatedAt: '2026', internal: true };
  const command = createPageCommand(values);
  expect(command).toEqual(page);
  expect(updatePageCommand({ ...values, status: 'published' }, command)).toEqual({
    status: 'published',
  });
  expect(() => createPageCommand({ ...page, hero: '{' })).toThrow();
  expect(pageDraft(undefined, 'operator', 'create')).toBeUndefined();
  expect(pageDraft('one', 'operator', 'create')?.storageKey).not.toEqual(
    pageDraft('two', 'operator', 'create')?.storageKey,
  );
});

it('rejects unauthenticated writes, retains failed edits and only replaces them after retry', async () => {
  const values = { status: 'archived', id: '1', email: 'read-only' };
  const command = () => contactStatusCommand(values);
  const onUpdated = vi.fn();
  const options = {
    endpoint: '/contact-submissions/1',
    editing: true,
    command,
    onUpdated,
    errorMessage: ({ i18nKey }: { i18nKey?: string }) => i18nKey ?? 'error',
  };
  await expect(submitFormCommand({ ...options, editing: false })).rejects.toThrow('unauthorized');
  const http = new HttpClient('https://example.invalid');
  const patch = vi
    .spyOn(http, 'patch')
    .mockRejectedValueOnce(new Error('private details'))
    .mockResolvedValueOnce(values);
  await expect(submitFormCommand({ ...options, http })).rejects.toThrow('server_error');
  expect(onUpdated).not.toHaveBeenCalled();
  await submitFormCommand({ ...options, http });
  expect(patch).toHaveBeenLastCalledWith(options.endpoint, { status: 'archived' });
  expect(onUpdated).toHaveBeenCalledWith(values);
  vi.spyOn(http, 'post').mockRejectedValueOnce(new Error('private details'));
  await expect(submitFormCommand({ ...options, http, editing: false })).rejects.toThrow(
    'server_error',
  );
});
