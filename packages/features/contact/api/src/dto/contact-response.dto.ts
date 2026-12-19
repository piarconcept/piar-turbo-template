import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { ContactSubmissionEntityProps, ContactSubmissionStatus } from '@piar/domain-models';

export class ContactReceiptDto {
  @ApiProperty({ type: Boolean, example: true }) success!: boolean;
}

export class ContactResponseDto implements ContactSubmissionEntityProps {
  @ApiProperty({ type: String, format: 'uuid' }) id!: string;
  @ApiProperty({ type: String }) name!: string;
  @ApiProperty({ type: String, format: 'email' }) email!: string;
  @ApiProperty({ type: String }) message!: string;
  @ApiProperty({ type: Boolean }) consent!: boolean;
  @ApiPropertyOptional({ type: [String] }) lastPages?: string[];
  @ApiPropertyOptional({ type: String }) locale?: string;
  @ApiPropertyOptional({ type: String }) source?: string;
  @ApiPropertyOptional({ enum: ['new', 'archived'] }) status?: ContactSubmissionStatus;
  @ApiPropertyOptional({ type: 'object', additionalProperties: { type: 'string' } })
  metadata?: Record<string, string>;
  @ApiProperty({ type: String, format: 'date-time' }) createdAt!: Date;
  @ApiProperty({ type: String, format: 'date-time' }) updatedAt!: Date;
}

export class ContactListResponseDto {
  @ApiProperty({ type: [ContactResponseDto] }) rows!: ContactResponseDto[];
  @ApiProperty({ type: Number }) total!: number;
}
