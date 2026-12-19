import { BaseEntityProps } from '@piar/domain-models';
import { EntityFieldsConfig, FieldType } from '../common/types';

/**
 * Base entity fields configuration
 * These fields are common to all entities
 */
export const baseEntityFieldsConfig = {
  entityName: 'BaseEntity',
  fields: [
    {
      key: 'id',
      type: FieldType.String,
      label: 'fields.base.id.label',
      description: 'fields.base.id.description',
      required: true,
      editable: false,
      visible: true,
      ui: {
        component: 'input',
        className: 'font-mono text-sm',
      },
      permissions: {
        view: ['admin', 'user'],
        edit: [],
      },
    },
    {
      key: 'createdAt',
      type: FieldType.Date,
      label: 'fields.base.createdAt.label',
      description: 'fields.base.createdAt.description',
      required: true,
      editable: false,
      visible: true,
      ui: {
        component: 'datetime',
        format: 'YYYY-MM-DD HH:mm:ss',
      },
      permissions: {
        view: ['admin', 'user'],
        edit: [],
      },
    },
    {
      key: 'updatedAt',
      type: FieldType.Date,
      label: 'fields.base.updatedAt.label',
      description: 'fields.base.updatedAt.description',
      required: true,
      editable: false,
      visible: true,
      ui: {
        component: 'datetime',
        format: 'YYYY-MM-DD HH:mm:ss',
      },
      permissions: {
        view: ['admin', 'user'],
        edit: [],
      },
    },
  ],
  groups: [
    {
      id: 'system',
      label: 'groups.system',
      fields: ['id', 'createdAt', 'updatedAt'],
      collapsible: true,
      defaultCollapsed: true,
      order: 999,
    },
  ],
} satisfies EntityFieldsConfig<BaseEntityProps>;
