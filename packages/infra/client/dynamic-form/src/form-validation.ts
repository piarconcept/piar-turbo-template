import {
  FieldType,
  type EntityFieldsConfig,
  type FieldConfig,
  type ValidationRule,
} from '@piar/ui-fields';
import type { DynamicFormMode, DynamicFormValues } from './types';
import { translateWithFallback } from './fields/utils';

export function getInitialValues<TEntity>(
  config: EntityFieldsConfig<TEntity>,
  mode: DynamicFormMode,
  initial?: DynamicFormValues,
) {
  const values: DynamicFormValues = { ...(initial ?? {}) };

  // Unset columns on existing records must stay unset during an unrelated edit.
  if (mode !== 'create') return values;

  for (const field of config.fields as Array<FieldConfig<TEntity, unknown>>) {
    const k = String(field.key);
    if (values[k] === undefined && field.defaultValue !== undefined) values[k] = field.defaultValue;
  }

  return values;
}

export const BASE_METADATA_KEYS = new Set(['id', 'createdAt', 'updatedAt']);

export function shouldRenderField(
  field: FieldConfig,
  mode: DynamicFormMode,
  values: DynamicFormValues,
) {
  if (mode === 'create' && BASE_METADATA_KEYS.has(String(field.key))) return false;
  if (field.visible === false) return false;

  if (field.dependsOn && Array.isArray(field.dependsOn)) {
    const deps = field.dependsOn as Array<
      string | { field: string; condition?: (value: unknown) => boolean }
    >;

    const satisfied = deps.every((dep) => {
      if (typeof dep === 'string') return Boolean(values[dep]);
      const value = values[dep.field];
      return dep.condition ? dep.condition(value) : Boolean(value);
    });

    if (!satisfied) return false;
  }

  return true;
}

function normalizeForComparison(value: unknown): unknown {
  if (value == null) return value;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(normalizeForComparison);
  if (typeof value !== 'object') return value;

  const record = value as Record<string, unknown>;
  const sortedKeys = Object.keys(record).sort();
  const normalized: Record<string, unknown> = {};
  for (const key of sortedKeys) {
    normalized[key] = normalizeForComparison(record[key]);
  }
  return normalized;
}

export function serializeForComparison(values: DynamicFormValues): string {
  try {
    return JSON.stringify(normalizeForComparison(values));
  } catch {
    return '';
  }
}

function isValueEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function getRuleMessage(
  t: ((key: string) => string) | undefined,
  message: string | undefined,
  fallback: string,
) {
  if (!message) return fallback;
  return translateWithFallback(t, message, message);
}

function validateRule(
  rule: ValidationRule,
  value: unknown,
  context: DynamicFormValues,
  t?: (key: string) => string,
): string | undefined {
  if (rule.pattern && typeof value === 'string') {
    rule.pattern.lastIndex = 0;
    if (!rule.pattern.test(value)) {
      return getRuleMessage(t, rule.message, 'Invalid format');
    }
  }

  if (typeof rule.minLength === 'number') {
    const length = typeof value === 'string' || Array.isArray(value) ? value.length : undefined;
    if (typeof length === 'number' && length < rule.minLength) {
      return getRuleMessage(t, rule.message, `Minimum length is ${rule.minLength}`);
    }
  }

  if (typeof rule.maxLength === 'number') {
    const length = typeof value === 'string' || Array.isArray(value) ? value.length : undefined;
    if (typeof length === 'number' && length > rule.maxLength) {
      return getRuleMessage(t, rule.message, `Maximum length is ${rule.maxLength}`);
    }
  }

  if (typeof rule.min === 'number') {
    const numeric = typeof value === 'number' ? value : Number(value);
    if (Number.isFinite(numeric) && numeric < rule.min) {
      return getRuleMessage(t, rule.message, `Minimum value is ${rule.min}`);
    }
  }

  if (typeof rule.max === 'number') {
    const numeric = typeof value === 'number' ? value : Number(value);
    if (Number.isFinite(numeric) && numeric > rule.max) {
      return getRuleMessage(t, rule.message, `Maximum value is ${rule.max}`);
    }
  }

  if (rule.custom && !rule.custom(value, context)) {
    return getRuleMessage(t, rule.message, 'Invalid value');
  }

  return undefined;
}

export function validateField(
  field: FieldConfig,
  values: DynamicFormValues,
  mode: DynamicFormMode,
  t?: (k: string) => string,
): string | undefined {
  if (mode === 'view' || !shouldRenderField(field, mode, values)) return undefined;

  const key = String(field.key);
  const value = values[key];
  const isReadonlyField =
    field.editable === false ||
    field.disabled === true ||
    (mode !== 'create' && BASE_METADATA_KEYS.has(key));
  if (isReadonlyField) return undefined;

  if (field.required && isValueEmpty(value)) {
    return translateWithFallback(t, 'validation.required', 'Required');
  }

  if (isValueEmpty(value)) return undefined;

  if (field.type === FieldType.JSON && typeof value !== 'object') {
    return translateWithFallback(t, 'validation.json', 'Enter a JSON object or array');
  }

  if (field.type === FieldType.Email && typeof value === 'string') {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) {
      return translateWithFallback(t, 'validation.email', 'Invalid email');
    }
  }

  if (field.type === FieldType.URL && typeof value === 'string') {
    try {
      const parsed = new URL(value);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return translateWithFallback(t, 'validation.url', 'Invalid URL');
      }
    } catch {
      return translateWithFallback(t, 'validation.url', 'Invalid URL');
    }
  }

  if (field.type === FieldType.Phone && typeof value === 'string') {
    const phonePattern = /^[+\d().\-\s]{7,20}$/;
    if (!phonePattern.test(value)) {
      return translateWithFallback(t, 'validation.phone', 'Invalid phone number');
    }
  }

  if (field.type === FieldType.Number) {
    const numeric = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(numeric)) {
      return translateWithFallback(t, 'validation.number', 'Invalid number');
    }
  }

  if (field.type === FieldType.Date) {
    const date = value instanceof Date ? value : new Date(String(value));
    if (Number.isNaN(date.getTime())) {
      return translateWithFallback(t, 'validation.date', 'Invalid date');
    }
  }

  const rules = Array.isArray(field.validation)
    ? field.validation
    : field.validation
      ? [field.validation]
      : [];

  for (const rule of rules) {
    const error = validateRule(rule, value, values, t);
    if (error) return error;
  }

  return undefined;
}

export function validateForm(
  config: EntityFieldsConfig,
  values: DynamicFormValues,
  mode: DynamicFormMode,
  t?: (k: string) => string,
  original?: DynamicFormValues,
) {
  const errors: Record<string, string> = {};

  for (const field of config.fields as Array<FieldConfig>) {
    const key = String(field.key);
    if (mode === 'edit' && original && Object.is(original[key], values[key])) continue;
    const error = validateField(field, values, mode, t);
    if (error) errors[key] = error;
  }

  return errors;
}
