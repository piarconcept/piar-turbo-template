import type { FieldConfig } from '@piar/ui-fields';
import { clsx } from 'clsx';
import { useFieldOptions } from './use-field-options';

export function SelectField({
  id,
  value,
  onChange,
  placeholder,
  options,
  disabled,
  t,
  context,
}: {
  id: string;
  value: unknown;
  onChange: (next: unknown) => void;
  placeholder?: string;
  options?: FieldConfig['options'];
  disabled?: boolean;
  t?: (key: string) => string;
  context: Record<string, unknown>;
}) {
  const normalized = useFieldOptions(options, context, t);

  return (
    <select
      id={id}
      value={value == null ? '' : String(value)}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={clsx(
        'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm',
        disabled ? 'bg-gray-100 text-gray-500' : '',
      )}
    >
      {placeholder ? <option value="">{placeholder}</option> : null}
      {normalized.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
