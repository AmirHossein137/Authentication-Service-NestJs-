import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { ROLE_MESSAGES } from '../constants/role.message';

@ApiSchema({
  description: 'اعطای یک مجوز به نقش با شناسه مجوز',
})
export class AssignRolePermissionDto {
  @ApiProperty({ description: 'شناسه مجوز', example: 1 })
  @Type(() => Number)
  @IsInt({ message: ROLE_MESSAGES.PERMISSION_ID_NUMBER })
  @Min(1, { message: ROLE_MESSAGES.PERMISSION_ID_INVALID })
  permissionId: number;
}
