'use client';

import * as React from 'react';
import { clsx } from 'clsx';
import { type EntityFieldsConfig, type FieldConfig } from '@piar/ui-fields';
import { Button, Text } from '@piar/ui-components';
import type { DynamicFormProps, DynamicFormValues } from './types';
import { FieldRenderer } from './fields/FieldRenderer';
import { translateWithFallback } from './fields/utils';

import {
  getInitialValues,
  BASE_METADATA_KEYS,
  validateField,
  validateForm,
  serializeForComparison,
  shouldRenderField,
} from './form-validation';
import { clearDraft, saveDraft, restoreDraft } from './form-draft';

export function DynamicForm<TEntity>({
  config,
  values: valuesProp,
  mode = 'create',
  onSubmit,
  t,
  warnOnUnsavedChanges = true,
  autosave,
  className,
}: DynamicFormProps<TEntity>) {
  const initialValues = React.useMemo(
    () =>
      getInitialValues(
        config as EntityFieldsConfig,
        mode,
        valuesProp as DynamicFormValues | undefined,
      ),
    [config, mode, valuesProp],
  );
  const [values, setValues] = React.useState<DynamicFormValues>(() => initialValues);

  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [lastDraftSavedAt, setLastDraftSavedAt] = React.useState<string | null>(null);
  const baselineSerializedRef = React.useRef<string>(serializeForComparison(initialValues));
  const currentSerialized = React.useMemo(() => serializeForComparison(values), [values]);
  const isDirty = currentSerialized !== baselineSerializedRef.current;
  const leavePrompt = translateWithFallback(
    t,
    'common.general.unsavedChanges',
    'You have unsaved changes. Leave without saving?',
  );
  const draft = mode !== 'view' && autosave?.enabled && autosave.storageKey ? autosave : undefined;
  const draftKey = draft?.storageKey;
  const draftOptions = React.useRef(draft);
  draftOptions.current = draft;
  const fieldsByKey = React.useMemo(() => {
    const map = new Map<string, FieldConfig<TEntity, unknown>>();
    for (const field of config.fields as Array<FieldConfig<TEntity, unknown>>) {
      map.set(String(field.key), field);
    }
    return map;
  }, [config.fields]);

  React.useEffect(() => {
    const options = draftOptions.current;
    setValues(
      options && options.restoreDraftOnMount !== false
        ? restoreDraft(options, initialValues)
        : initialValues,
    );
    baselineSerializedRef.current = serializeForComparison(initialValues);
    setErrors({});
    setLastDraftSavedAt(null);
  }, [initialValues, draftKey]);

  React.useEffect(() => {
    const options = draftOptions.current;
    if (!options || isSubmitting) return;
    const timeout = window.setTimeout(() => {
      if (!isDirty) {
        clearDraft(options);
        setLastDraftSavedAt(null);
        return;
      }
      const saved = saveDraft(options, initialValues, values);
      setLastDraftSavedAt(saved ? new Date().toISOString() : null);
    }, options.debounceMs ?? 800);
    return () => window.clearTimeout(timeout);
  }, [draftKey, initialValues, isSubmitting, isDirty, values]);

  React.useEffect(() => {
    if (!warnOnUnsavedChanges || !isDirty || isSubmitting) return;
    if (typeof window === 'undefined') return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = leavePrompt;
      return leavePrompt;
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [warnOnUnsavedChanges, isDirty, isSubmitting, leavePrompt]);

  React.useEffect(() => {
    if (!warnOnUnsavedChanges || !isDirty || isSubmitting) return;
    if (typeof document === 'undefined') return;

    const onDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.getAttribute('target') && anchor.getAttribute('target') !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#')) return;

      const currentUrl = new URL(window.location.href);
      const targetUrl = new URL(anchor.href, window.location.href);
      const isSameUrl = targetUrl.href === currentUrl.href;
      if (isSameUrl) return;

      const shouldLeave = window.confirm(leavePrompt);
      if (!shouldLeave) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    document.addEventListener('click', onDocumentClick, true);
    return () => document.removeEventListener('click', onDocumentClick, true);
  }, [warnOnUnsavedChanges, isDirty, isSubmitting, leavePrompt]);

  const setValue = (key: string, next: unknown) => {
    if (mode === 'view' || isSubmitting) return;
    setValues((prev: DynamicFormValues) => {
      const nextValues = { ...prev, [key]: next };

      setErrors((currentErrors) => {
        const field = fieldsByKey.get(key);
        if (!field) return currentErrors;
        if (!(key in currentErrors)) return currentErrors;

        const fieldError = validateField(field as FieldConfig, nextValues, mode, t);
        if (fieldError) {
          if (currentErrors[key] === fieldError) return currentErrors;
          return { ...currentErrors, [key]: fieldError };
        }

        const { [key]: _, ...rest } = currentErrors;
        return rest;
      });

      return nextValues;
    });
    setSuccessMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'view' || isSubmitting) return;
    setSuccessMessage(null);

    const nextErrors = validateForm(config as EntityFieldsConfig, values, mode, t, initialValues);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!onSubmit) {
      setErrors({ form: 'Submission handler is not defined' });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(values);
      setErrors({});
      setSuccessMessage(translateWithFallback(t, 'common.status.success', 'Saved successfully'));
      baselineSerializedRef.current = serializeForComparison(values);
      if (draft) clearDraft(draft);
      setLastDraftSavedAt(null);
    } catch (e) {
      setErrors({
        form:
          e instanceof Error && e.message
            ? e.message
            : translateWithFallback(t, 'common.server_error', 'Unable to save'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={clsx('space-y-6', className)}>
      {config.groups?.length ? (
        <div className="space-y-8">
          {config.groups
            .slice()
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((group) => {
              const fieldKeys = group.fields
                .map(String)
                .filter((k) => !(mode === 'create' && BASE_METADATA_KEYS.has(k)));

              if (fieldKeys.length === 0) return null;

              return (
                <section key={group.id} className="rounded-2xl border border-gray-200 bg-white p-6">
                  <Text as="h2" variant="h4" className="text-[var(--color-secondary)]">
                    {t ? t(group.label) : group.label}
                  </Text>
                  {group.description && (
                    <Text as="p" variant="bodySmall" className="mt-2 text-gray-600">
                      {t ? t(group.description) : group.description}
                    </Text>
                  )}

                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    {fieldKeys.map((fieldKey) => {
                      const field = config.fields.find((f) => String(f.key) === String(fieldKey));
                      if (!field) return null;
                      if (!shouldRenderField(field as FieldConfig, mode, values)) return null;

                      const disabled =
                        isSubmitting ||
                        mode === 'view' ||
                        (mode !== 'create' && BASE_METADATA_KEYS.has(String(field.key)));

                      return (
                        <FieldRenderer
                          key={String(field.key)}
                          field={field as FieldConfig<TEntity, unknown>}
                          value={values[String(field.key)]}
                          error={errors[String(field.key)]}
                          setValue={(next) => setValue(String(field.key), next)}
                          t={t}
                          disabled={disabled}
                          values={values}
                        />
                      );
                    })}
                  </div>
                </section>
              );
            })}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {config.fields
            .filter((f) => shouldRenderField(f as FieldConfig, mode, values))
            .map((field) => {
              const disabled =
                isSubmitting ||
                mode === 'view' ||
                (mode !== 'create' && BASE_METADATA_KEYS.has(String(field.key)));

              return (
                <FieldRenderer
                  key={String(field.key)}
                  field={field as FieldConfig<TEntity, unknown>}
                  value={values[String(field.key)]}
                  error={errors[String(field.key)]}
                  setValue={(next) => setValue(String(field.key), next)}
                  t={t}
                  disabled={disabled}
                  values={values}
                />
              );
            })}
        </div>
      )}

      {errors.form ? (
        <div role="alert" className="rounded-md bg-red-50 p-4">
          <Text variant="bodySmall" className="text-red-700">
            {errors.form}
          </Text>
        </div>
      ) : null}

      {successMessage ? (
        <div className="rounded-md bg-green-50 p-4" role="status" aria-live="polite">
          <Text variant="bodySmall" className="text-green-700">
            {successMessage}
          </Text>
        </div>
      ) : null}

      {draft && lastDraftSavedAt ? (
        <Text as="p" variant="caption" className="text-gray-500">
          {translateWithFallback(t, 'common.status.draftSaved', 'Draft saved')}:{' '}
          {new Date(lastDraftSavedAt).toLocaleTimeString()}
        </Text>
      ) : null}

      {isDirty ? (
        <Text as="p" variant="caption" className="text-amber-700">
          {translateWithFallback(t, 'common.general.unsavedChanges', 'You have unsaved changes')}
        </Text>
      ) : null}

      {mode !== 'view' && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting
              ? translateWithFallback(t, 'common.status.loading', 'Saving...')
              : translateWithFallback(t, 'common.actions.save', 'Save')}
          </Button>
        </div>
      )}
    </form>
  );
}
