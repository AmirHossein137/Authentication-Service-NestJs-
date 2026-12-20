import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, Min } from 'class-validator';
import { USER_PERMISSION_MESSAGES } from '../constants/user-permission.message';

@ApiSchema({
  description: 'اعطای چند مجوز به کاربر با شناسه کاربر و لیست شناسه مجوزها',
})
export class AssignUserPermissionsDto {
  @ApiProperty({ description: 'شناسه کاربر', example: 1 })
  @Type(() => Number)
  @IsInt({ message: USER_PERMISSION_MESSAGES.USER_ID_NUMBER })
  @Min(1, { message: USER_PERMISSION_MESSAGES.USER_ID_INVALID })
  userId: number;

  @ApiProperty({
    description: 'لیست شناسه مجوزها',
    example: [1, 2, 3],
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1, { message: USER_PERMISSION_MESSAGES.PERMISSION_IDS_REQUIRED })
  @Type(() => Number)
  @IsInt({ each: true, message: USER_PERMISSION_MESSAGES.PERMISSION_ID_NUMBER })
  @Min(1, { each: true, message: USER_PERMISSION_MESSAGES.PERMISSION_ID_INVALID })
  permissionIds: number[];
}
