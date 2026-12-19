# @piar/ui-fields

Client presentation metadata for Account, Contact Submission and Dynamic Page. Add it as a
`workspace:*` dependency. The field key, dependencies and groups are checked against the
model when supplied. UI visibility and permissions are hints. The API owns authorization.

```ts
import type { AccountEntityProps } from '@piar/domain-models';
import { accountEntityFieldsConfig, type FieldConfig } from '@piar/ui-fields';

const fields: FieldConfig<AccountEntityProps>[] = accountEntityFieldsConfig.fields;
const email = fields.find((field) => field.key === 'email');
```

See [shared UI and styling](../../../docs/features/ui-components-atomic-design.md) for
validation, translation and draft handling.
