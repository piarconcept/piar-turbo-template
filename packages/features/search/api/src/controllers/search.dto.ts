import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import type {
  BackofficeSearchCollection,
  BackofficeSearchItem,
  BackofficeSearchResponse,
} from '@piar/search-configuration';

export class SearchQueryDto {
  @ApiProperty({ type: String, maxLength: 200 })
  @IsString()
  @MaxLength(200)
  q!: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  locale?: string;

  @ApiPropertyOptional({
    type: Number,
    minimum: 1,
    maximum: 999999999,
    description: 'The server caps each collection at 50 items.',
  })
  @IsOptional()
  @Matches(/^[1-9]\d{0,8}$/)
  limitPerCollection?: string;
}

class SearchItemDto implements BackofficeSearchItem {
  @ApiProperty({ type: String, format: 'uuid' }) id!: string;
  @ApiProperty({ type: String }) title!: string;
  @ApiPropertyOptional({ type: String }) subtitle?: string;
  @ApiPropertyOptional({ type: String }) description?: string;
  @ApiProperty({ type: String }) path!: string;
  @ApiPropertyOptional({ type: String, format: 'date-time' }) updatedAt?: string;
}

class SearchCollectionDto implements BackofficeSearchCollection {
  @ApiProperty({ enum: ['accounts'] }) key!: 'accounts';
  @ApiProperty({ type: Number }) total!: number;
  @ApiProperty({ type: [SearchItemDto] }) items!: SearchItemDto[];
}

export class SearchResponseDto implements BackofficeSearchResponse {
  @ApiProperty({ type: String }) query!: string;
  @ApiProperty({ type: Number }) total!: number;
  @ApiProperty({ type: [SearchCollectionDto] }) collections!: SearchCollectionDto[];
}
