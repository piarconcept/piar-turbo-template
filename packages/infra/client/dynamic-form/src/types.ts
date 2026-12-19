import type { EntityFieldsConfig } from '@piar/ui-fields';

export type DynamicFormMode = 'create' | 'edit' | 'view';

export type DynamicFormValues = Record<string, unknown>;

export interface DynamicFormAutosaveOptions {
  enabled?: boolean;
  /** Supply a session- and operator-specific key and an explicit allowlist of non-sensitive scalar fields. */
  storageKey: string;
  fields: readonly string[];
  debounceMs?: number;
  restoreDraftOnMount?: boolean;
}

export interface DynamicFormProps<TEntity = unknown> {
  config: EntityFieldsConfig<TEntity>;
  values?: Partial<Record<keyof TEntity & string, unknown>> | DynamicFormValues;
  mode?: DynamicFormMode;
  /** Called when the form is submitted and validation passes. */
  onSubmit?: (values: DynamicFormValues) => void | Promise<void>;
  /** Translate helper for labels/placeholders (optional). */
  t?: (key: string) => string;
  warnOnUnsavedChanges?: boolean;
  autosave?: DynamicFormAutosaveOptions;
  className?: string;
}
