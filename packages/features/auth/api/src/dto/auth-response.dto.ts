import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ACCOUNT_ROLES, type AccountRole } from '@piar/domain-models';
import type { AuthSession, ForgotPasswordResponse } from '@piar/auth-configuration';

export class AuthAccountDto {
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

export class AuthSessionDto implements AuthSession {
  @ApiProperty({ type: String })
  token!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  expiresAt!: string;

  @ApiPropertyOptional({ type: String })
  refreshToken?: string;

  @ApiPropertyOptional({ type: String, format: 'date-time' })
  refreshExpiresAt?: string;
}

export class AuthAccountResponseDto {
  @ApiProperty({ type: AuthAccountDto })
  account!: AuthAccountDto;
}

export class LoginResponseDto extends AuthAccountResponseDto {
  @ApiProperty({ type: AuthSessionDto })
  session!: AuthSessionDto;
}

export class RefreshSessionResponseDto extends AuthSessionDto {
  @ApiProperty({ type: AuthAccountDto })
  account!: AuthAccountDto;
}

export class ForgotPasswordResponseDto implements ForgotPasswordResponse {
  @ApiProperty({ type: Boolean })
  success!: boolean;

  @ApiPropertyOptional({ type: String })
  message?: string;
}
