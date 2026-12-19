import { ApiProperty } from '@nestjs/swagger';
import type { ContactSubmissionStatus } from '@piar/domain-models';
import type { UpdateContactSubmissionPayload } from '@piar/contact-configuration';
import { IsIn } from 'class-validator';

export class UpdateContactSubmissionDto implements Omit<UpdateContactSubmissionPayload, 'id'> {
  @ApiProperty({ enum: ['new', 'archived'] })
  @IsIn(['new', 'archived'])
  status!: ContactSubmissionStatus;
}
