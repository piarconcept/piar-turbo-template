import { useEffect, useState } from 'react';
import type { FieldConfig, FieldOption } from '@piar/ui-fields';
import { normalizeOptions } from './utils';

export function useFieldOptions(
  options: FieldConfig['options'],
  context: Record<string, unknown>,
  translate?: (key: string) => string,
) {
  const [resolved, setResolved] = useState<FieldOption[]>([]);
  useEffect(() => {
    if (typeof options !== 'function') return;
    let active = true;
    void Promise.resolve()
      .then(() => options(context))
      .then(
        (result) => {
          if (active) setResolved(result);
        },
        () => {
          if (active) setResolved([]);
        },
      );
    return () => {
      active = false;
    };
  }, [options, context]);
  return normalizeOptions(typeof options === 'function' ? resolved : options, translate);
}
