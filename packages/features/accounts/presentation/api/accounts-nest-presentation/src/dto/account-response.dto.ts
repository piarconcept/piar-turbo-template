import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ACCOUNT_ROLES, type AccountRole } from '@piar/domain-models';
import type {
  GetAccountResponse,
  ListAccountsResponse,
  UpdateAccountResponse,
} from '@piar/accounts-use-cases';

export class AccountResponseDto implements GetAccountResponse, UpdateAccountResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  id!: string;

  @ApiProperty({ type: String })
  accountCode!: string;

  @ApiPropertyOptional({ type: String, format: 'email' })
  email?: string;

  @ApiPropertyOptional({ enum: [...ACCOUNT_ROLES] })
  role?: AccountRole;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: string;
}

export class ListAccountsResponseDto implements ListAccountsResponse {
  @ApiProperty({ type: [AccountResponseDto] })
  rows!: AccountResponseDto[];

  @ApiProperty({ type: Number })
  total!: number;
}
