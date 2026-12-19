import type { FieldConfig } from '@piar/ui-fields';
import { useFieldOptions } from './use-field-options';

export function RadioField({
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
  const selected = value == null ? '' : String(value);

  return (
    <div className="space-y-2">
      {normalized.map((o, index) => (
        <label key={o.value} className="flex items-center gap-2 text-sm text-gray-900">
          <input
            type="radio"
            name={id}
            id={index === 0 ? id : undefined}
            value={o.value}
            checked={selected === o.value}
            onChange={() => onChange(o.value)}
            disabled={disabled || o.disabled}
          />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}
