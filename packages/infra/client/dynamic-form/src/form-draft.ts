import type { DynamicFormAutosaveOptions, DynamicFormValues } from './types';

const prefix = 'dynamic-form:';
const lifetime = 30 * 60 * 1000;

type Draft = { expiresAt: number; changes: DynamicFormValues };

/** Drafts are optional. Browsers can deny storage access even when reading the property. */
function storage(name: 'localStorage' | 'sessionStorage', work: (store: Storage) => void) {
  try {
    work(window[name]);
    return true;
  } catch {
    return false;
  }
}

function allowedChanges(
  values: DynamicFormValues,
  fields: readonly string[],
  initial: DynamicFormValues,
) {
  const entries = fields.flatMap((key) => {
    const value = values[key];
    return Object.prototype.hasOwnProperty.call(values, key) &&
      value !== initial[key] &&
      (typeof value === 'string' ||
        typeof value === 'boolean' ||
        (typeof value === 'number' && Number.isFinite(value)))
      ? [[key, value] as const]
      : [];
  });
  return Object.fromEntries(entries);
}

function read(store: Storage, key: string): Draft | undefined {
  const raw = store.getItem(key);
  if (!raw) return;
  try {
    const draft = JSON.parse(raw);
    if (
      Number.isFinite(draft?.expiresAt) &&
      draft.expiresAt > Date.now() &&
      draft.changes &&
      typeof draft.changes === 'object' &&
      !Array.isArray(draft.changes)
    )
      return draft;
  } catch {
    // Drop corrupt data as well as expired data.
  }
  store.removeItem(key);
  return undefined;
}

export function pruneFormDrafts(scope?: string) {
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    storage(name, (store) => {
      for (let index = store.length - 1; index >= 0; index--) {
        const key = store.key(index);
        if (!key?.startsWith(prefix)) continue;
        if (name === 'localStorage' || !scope || !key.startsWith(`${prefix}${scope}:`)) {
          store.removeItem(key);
        } else {
          read(store, key);
        }
      }
    });
  }
}

export function restoreDraft(options: DynamicFormAutosaveOptions, initial: DynamicFormValues) {
  let restored = initial;
  storage('sessionStorage', (store) => {
    const draft = read(store, prefix + options.storageKey);
    if (draft) restored = { ...initial, ...allowedChanges(draft.changes, options.fields, initial) };
  });
  return restored;
}

export function saveDraft(
  options: DynamicFormAutosaveOptions,
  initial: DynamicFormValues,
  values: DynamicFormValues,
) {
  const changes = allowedChanges(values, options.fields, initial);
  if (!Object.keys(changes).length) {
    clearDraft(options);
    return false;
  }
  return storage('sessionStorage', (store) =>
    store.setItem(
      prefix + options.storageKey,
      JSON.stringify({
        expiresAt: Date.now() + lifetime,
        changes,
      }),
    ),
  );
}

export function clearDraft(options: DynamicFormAutosaveOptions) {
  storage('sessionStorage', (store) => store.removeItem(prefix + options.storageKey));
}
