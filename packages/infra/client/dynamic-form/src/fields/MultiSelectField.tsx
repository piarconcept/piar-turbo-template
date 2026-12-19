import type { FieldConfig } from '@piar/ui-fields';
import { clsx } from 'clsx';
import { useFieldOptions } from './use-field-options';

export function MultiSelectField({
  id,
  value,
  onChange,
  options,
  disabled,
  t,
  context,
}: {
  id: string;
  value: unknown;
  onChange: (next: unknown) => void;
  options?: FieldConfig['options'];
  disabled?: boolean;
  t?: (key: string) => string;
  context: Record<string, unknown>;
}) {
  const normalized = useFieldOptions(options, context, t);

  const selected = new Set(Array.isArray(value) ? value.map(String) : []);

  return (
    <select
      id={id}
      multiple
      value={[...selected]}
      onChange={(e) => {
        const next = Array.from(e.target.selectedOptions).map((o) => o.value);
        onChange(next);
      }}
      disabled={disabled}
      className={clsx(
        'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm',
        disabled ? 'bg-gray-100 text-gray-500' : '',
      )}
    >
      {normalized.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
