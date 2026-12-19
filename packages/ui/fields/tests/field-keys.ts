import type { AccountEntityProps } from '@piar/domain-models';
import type { FieldConfig, FieldGroup } from '../src';

export const known: FieldConfig<AccountEntityProps>['key'] = 'accountCode';
export const untyped: FieldConfig['key'] = 'customKey';
// @ts-expect-error An Account field must exist on the domain model.
export const unknown: FieldConfig<AccountEntityProps>['key'] = 'customKey';
// @ts-expect-error Groups cannot refer to an unknown field either.
export const invalidGroup: FieldGroup<AccountEntityProps>['fields'] = ['customKey'];
