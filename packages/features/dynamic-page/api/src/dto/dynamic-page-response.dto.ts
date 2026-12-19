import { ApiProperty, ApiPropertyOptional, PickType } from '@nestjs/swagger';
import type { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { z } from 'zod';
import {
  publicPageSchema,
  type PublicPage,
} from '../use-cases/get-public-dynamic-page-by-slug.use-case';
import { CreateDynamicPageDto } from './create-dynamic-page.dto';

export class DynamicPageResponseDto extends CreateDynamicPageDto {
  @ApiProperty({ type: String, format: 'uuid' }) id!: string;
  @ApiProperty({ type: String, format: 'date-time' }) createdAt!: Date;
  @ApiProperty({ type: String, format: 'date-time' }) updatedAt!: Date;
}

export class DynamicPageListResponseDto {
  @ApiProperty({ type: [DynamicPageResponseDto] }) rows!: DynamicPageResponseDto[];
  @ApiProperty({ type: Number }) total!: number;
}

export class PublicPageResponseDto
  extends PickType(CreateDynamicPageDto, ['slug', 'hero', 'seo'])
  implements PublicPage
{
  @ApiPropertyOptional({
    allOf: [
      z.toJSONSchema(publicPageSchema.shape.sections, { target: 'openapi-3.0' }) as SchemaObject,
    ],
    type: Object,
  })
  sections?: PublicPage['sections'];
}
