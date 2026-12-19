import type { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { ApiProperty } from '@nestjs/swagger';
import { ValidateBy } from 'class-validator';
import { z } from 'zod';
import { dynamicPageSchema } from '@piar/domain-models';
import type { CreateDynamicPagePayload } from '@piar/dynamic-page-configuration';

// Share the nested content schema with persistence. Nest still rejects fields outside the DTO.
function PageField(name: keyof CreateDynamicPagePayload): PropertyDecorator {
  const field = dynamicPageSchema.shape[name];
  const schema = z.toJSONSchema(field, { target: 'openapi-3.0' }) as SchemaObject;
  return (target, key) => {
    ApiProperty({ required: !field.isOptional(), allOf: [schema], type: Object })(target, key);
    ValidateBy({
      name: 'dynamicPageField',
      validator: {
        validate: (value: unknown) => field.safeParse(value).success,
      },
    })(target, key);
  };
}

export class CreateDynamicPageDto implements CreateDynamicPagePayload {
  @PageField('pageCode') pageCode!: string;
  @PageField('slug') slug!: string;
  @PageField('status') status?: CreateDynamicPagePayload['status'];
  @PageField('hero') hero!: CreateDynamicPagePayload['hero'];
  @PageField('sections') sections?: CreateDynamicPagePayload['sections'];
  @PageField('seo') seo?: CreateDynamicPagePayload['seo'];
  @PageField('isActive') isActive?: boolean;
  @PageField('webPriority') webPriority?: number;
  @PageField('showOnPublicWeb') showOnPublicWeb?: boolean;
  @PageField('metadata') metadata?: CreateDynamicPagePayload['metadata'];
}
