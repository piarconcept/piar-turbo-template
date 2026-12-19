import { PartialType } from '@nestjs/swagger';
import type { UpdateDynamicPagePayload } from '@piar/dynamic-page-configuration';
import { CreateDynamicPageDto } from './create-dynamic-page.dto';

export class UpdateDynamicPageDto
  extends PartialType(CreateDynamicPageDto, { skipNullProperties: false })
  implements Omit<UpdateDynamicPagePayload, 'id'> {}
