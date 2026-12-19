import { Checkbox } from '@piar/ui-components';

export function BooleanField({
  id,
  value,
  onChange,
  disabled,
}: {
  id: string;
  value: unknown;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <Checkbox
      id={id}
      checked={Boolean(value)}
      onChange={(e) => onChange(e.currentTarget.checked)}
      disabled={disabled}
    />
  );
}
