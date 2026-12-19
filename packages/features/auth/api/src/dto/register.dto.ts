import { ACCOUNT_CODE_RULES } from '@piar/domain-models';
import { ApiProperty } from '@nestjs/swagger';
import type { RegisterRequest } from '@piar/auth-configuration';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

/**
 * Register DTO with Swagger decorators
 */
export class RegisterDto implements RegisterRequest {
  @ApiProperty({
    description: 'Unique account code',
    example: 'ACC-001',
    minLength: ACCOUNT_CODE_RULES.minLength,
    maxLength: ACCOUNT_CODE_RULES.maxLength,
    pattern: ACCOUNT_CODE_RULES.pattern.source,
    type: String,
  })
  @IsString()
  @MinLength(ACCOUNT_CODE_RULES.minLength)
  @MaxLength(ACCOUNT_CODE_RULES.maxLength)
  @Matches(ACCOUNT_CODE_RULES.pattern)
  accountCode!: string;

  @ApiProperty({
    description: 'User email address',
    example: 'user@piar.com',
    type: String,
    format: 'email',
  })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    description: 'User password (min 8 characters)',
    example: 'SecurePass123!',
    type: String,
    format: 'password',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
}
