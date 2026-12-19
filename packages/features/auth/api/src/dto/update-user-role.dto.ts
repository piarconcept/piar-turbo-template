import { ACCOUNT_ROLES } from '@piar/domain-models';
import { ApiProperty } from '@nestjs/swagger';
import type { UpdateUserRoleRequest, AccountRole } from '@piar/auth-configuration';
import { IsIn, IsUUID } from 'class-validator';

/**
 * Update User Role DTO with Swagger decorators
 */
export class UpdateUserRoleDto implements UpdateUserRoleRequest {
  @ApiProperty({
    description: 'User ID to update',
    format: 'uuid',
    type: String,
  })
  @IsUUID()
  userId!: string;

  @ApiProperty({
    description: 'New role for the user',
    example: 'admin',
    enum: [...ACCOUNT_ROLES],
    type: String,
  })
  @IsIn(ACCOUNT_ROLES)
  role!: AccountRole;
}
