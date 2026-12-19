import { ACCOUNT_CODE_RULES, type AccountEntityProps } from '@piar/domain-models';
import { baseEntityFieldsConfig } from './base-entity.config';
import { EntityFieldsConfig, FieldType } from '../common/types';

/**
 * Account entity fields configuration
 * Extends base entity with account-specific fields
 */
export const accountEntityFieldsConfig: EntityFieldsConfig<AccountEntityProps> = {
  entityName: 'AccountEntity',
  fields: [
    // Inherit base entity fields
    ...baseEntityFieldsConfig.fields,

    // Account-specific fields
    {
      key: 'accountCode',
      type: FieldType.String,
      label: 'fields.account.accountCode.label',
      description: 'fields.account.accountCode.description',
      required: true,
      editable: true,
      visible: true,
      validation: [{ ...ACCOUNT_CODE_RULES, message: 'validation.account.accountCode' }],
      ui: {
        component: 'input',
        placeholder: 'fields.account.accountCode.placeholder',
        helpText: 'fields.account.accountCode.helpText',
        className: 'font-mono',
      },
      permissions: {
        view: ['admin', 'user'],
        edit: ['admin'],
      },
    },
    {
      key: 'email',
      type: FieldType.Email,
      label: 'fields.account.email.label',
      description: 'fields.account.email.description',
      required: false,
      editable: true,
      visible: true,
      validation: {
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        maxLength: 254,
        message: 'validation.account.email',
      },
      ui: {
        component: 'input',
        placeholder: 'fields.account.email.placeholder',
        icon: 'mail',
      },
      permissions: {
        view: ['admin', 'user'],
        edit: ['admin', 'user'],
      },
    },
    {
      key: 'role',
      type: FieldType.Select,
      label: 'fields.account.role.label',
      description: 'fields.account.role.description',
      required: false,
      editable: true,
      visible: true,
      defaultValue: 'user',
      options: [
        {
          value: 'admin',
          label: 'options.account.role.admin.label',
          icon: 'shield',
        },
        {
          value: 'user',
          label: 'options.account.role.user.label',
          icon: 'user',
        },
      ],
      ui: {
        component: 'select',
      },
      permissions: {
        view: ['admin', 'user'],
        edit: ['admin'],
      },
    },
  ],
  groups: [
    {
      id: 'basic',
      label: 'groups.account',
      fields: ['accountCode', 'email', 'role'],
      collapsible: false,
      order: 1,
    },
    // Include metadata group from base
    ...(baseEntityFieldsConfig.groups || []),
  ],
};

/**
 * Helper to get only account-specific fields (excluding base entity fields)
 */
export const accountSpecificFields = accountEntityFieldsConfig.fields.filter(
  (field) => !['id', 'createdAt', 'updatedAt'].includes(field.key as string),
);
