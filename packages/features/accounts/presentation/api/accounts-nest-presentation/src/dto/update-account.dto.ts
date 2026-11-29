import { ApiPropertyOptional } from '@nestjs/swagger';
import { ACCOUNT_ROLES, type AccountRole } from '@piar/domain-models';
import type { UpdateAccountRequest } from '@piar/accounts-use-cases';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

type UpdateAccountBody = UpdateAccountRequest['payload'];

export class UpdateAccountDto implements UpdateAccountBody {
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 64, pattern: '^[A-Za-z0-9_-]+$' })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @Matches(/^[A-Za-z0-9_-]+$/)
  accountCode?: string;

  @ApiPropertyOptional({ type: String, format: 'email', nullable: true, maxLength: 254 })
  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string | null;

  @ApiPropertyOptional({ enum: [...ACCOUNT_ROLES], nullable: true })
  @IsOptional()
  @IsIn(ACCOUNT_ROLES)
  role?: AccountRole | null;
}
