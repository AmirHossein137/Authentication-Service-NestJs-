import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { USER_PERMISSION_MESSAGES } from '../constants/user-permission.message';

@ApiSchema({
  description: 'اعطای یک مجوز به کاربر با شناسه کاربر و شناسه مجوز',
})
export class AssignUserPermissionDto {
  @ApiProperty({ description: 'شناسه کاربر', example: 1 })
  @Type(() => Number)
  @IsInt({ message: USER_PERMISSION_MESSAGES.USER_ID_NUMBER })
  @Min(1, { message: USER_PERMISSION_MESSAGES.USER_ID_INVALID })
  userId: number;

  @ApiProperty({ description: 'شناسه مجوز', example: 1 })
  @Type(() => Number)
  @IsInt({ message: USER_PERMISSION_MESSAGES.PERMISSION_ID_NUMBER })
  @Min(1, { message: USER_PERMISSION_MESSAGES.PERMISSION_ID_INVALID })
  permissionId: number;
}
