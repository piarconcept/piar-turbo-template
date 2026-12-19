import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { accountEntityFieldsConfig, dynamicPageEntityFieldsConfig } from '@piar/ui-fields';
import { DynamicForm } from '../src/DynamicForm';
import { clearDraft, pruneFormDrafts, restoreDraft, saveDraft } from '../src/form-draft';
import { getInitialValues, validateForm } from '../src/form-validation';

it('renders a labelled, disabled role selector without a submit action in view mode', () => {
  const html = renderToStaticMarkup(
    createElement(DynamicForm, { config: accountEntityFieldsConfig, mode: 'view' }),
  );
  expect(html).toContain('for="role"');
  expect(html).toMatch(/<select[^>]*id="role"[^>]*disabled/);
  expect(html).toContain('value="admin"');
  expect(html).toContain('value="user"');
  expect(html).not.toContain('type="submit"');
});

it('matches account code limits and ignores unmodified historic values', () => {
  for (const accountCode of ['A', 'abc', 'x'.repeat(64)]) {
    expect(validateForm(accountEntityFieldsConfig, { accountCode }, 'edit')).toEqual({});
  }
  expect(
    validateForm(accountEntityFieldsConfig, { accountCode: 'x'.repeat(65) }, 'edit'),
  ).toHaveProperty('accountCode');
  const historic = { accountCode: 'legacy value' };
  expect(
    validateForm(
      accountEntityFieldsConfig,
      { ...historic, email: 'test@example.com' },
      'edit',
      undefined,
      historic,
    ),
  ).toEqual({});
  expect(validateForm(dynamicPageEntityFieldsConfig, { hero: '{' }, 'create')).toHaveProperty(
    'hero',
  );
});

function memoryStore() {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    key: (index: number) => [...values.keys()][index],
    setItem: (key: string, value: string) => values.set(key, value),
    getItem: (key: string) => values.get(key),
    removeItem: (key: string) => values.delete(key),
  };
}
describe('form drafts', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  const options = { storageKey: 'login1:editor1:page', fields: ['slug', 'status'] };
  const initial = { status: 'draft', slug: 'one' };
  it('only stores explicitly allowed changes and purges legacy and previous session data', () => {
    const sessionStorage = memoryStore();
    const localStorage = memoryStore();
    vi.stubGlobal('window', { sessionStorage, localStorage });
    localStorage.setItem('dynamic-form:contacts:1', 'legacy');
    expect(
      saveDraft(options, initial, { ...initial, slug: 'two', email: 'private', token: 'secret' }),
    ).toBe(true);
    const raw = sessionStorage.getItem('dynamic-form:' + options.storageKey);
    expect(JSON.parse(raw ?? '{}').changes).toEqual({ slug: 'two' });
    expect(restoreDraft(options, initial)).toEqual({ ...initial, slug: 'two' });
    pruneFormDrafts('login2');
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(0);
  });
  it('expires stale data and deletes a draft when the server confirms the save', () => {
    vi.stubGlobal('window', { sessionStorage: memoryStore() });
    vi.useFakeTimers();
    saveDraft(options, initial, { slug: 'two' });
    vi.advanceTimersByTime(31 * 60 * 1000);
    expect(restoreDraft(options, initial)).toEqual(initial);
    saveDraft(options, initial, { slug: 'two' });
    clearDraft(options);
    expect(restoreDraft(options, initial)).toEqual(initial);
  });
});

it('applies page defaults only to new records, preserving absent and false values while editing', () => {
  const existing = { slug: 'existing', isActive: false, showOnPublicWeb: false };
  for (const mode of ['edit', 'view'] as const) {
    expect(getInitialValues(dynamicPageEntityFieldsConfig, mode, existing)).toStrictEqual(existing);
  }
  expect(getInitialValues(dynamicPageEntityFieldsConfig, 'create')).toMatchObject({
    sections: [],
    seo: {},
    isActive: true,
    showOnPublicWeb: false,
    status: 'draft',
  });
});
