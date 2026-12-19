import { ApiPropertyOptional } from '@nestjs/swagger';
import { ACCOUNT_CODE_RULES, ACCOUNT_ROLES, type AccountRole } from '@piar/domain-models';
import type { UpdateAccountRequest } from '@piar/accounts-use-cases';
import {
  IsEmail,
  IsIn,
  IsISO8601,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

type UpdateAccountBody = UpdateAccountRequest['payload'];

export class UpdateAccountDto implements UpdateAccountBody {
  @ApiPropertyOptional({
    type: String,
    minLength: ACCOUNT_CODE_RULES.minLength,
    maxLength: ACCOUNT_CODE_RULES.maxLength,
    pattern: ACCOUNT_CODE_RULES.pattern.source,
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MinLength(ACCOUNT_CODE_RULES.minLength)
  @MaxLength(ACCOUNT_CODE_RULES.maxLength)
  @Matches(ACCOUNT_CODE_RULES.pattern)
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

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    description: 'Timestamp of the profile being edited',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsISO8601({ strict: true, strictSeparator: true })
  expectedUpdatedAt?: string;
}
