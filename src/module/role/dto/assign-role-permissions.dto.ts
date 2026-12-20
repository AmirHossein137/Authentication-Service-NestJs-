import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, Min } from 'class-validator';
import { ROLE_MESSAGES } from '../constants/role.message';

@ApiSchema({
  description: 'اعطای چند مجوز به نقش با لیست شناسه مجوزها',
})
export class AssignRolePermissionsDto {
  @ApiProperty({
    description: 'لیست شناسه مجوزها',
    example: [1, 2, 3],
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1, { message: ROLE_MESSAGES.PERMISSION_IDS_REQUIRED })
  @Type(() => Number)
  @IsInt({ each: true, message: ROLE_MESSAGES.PERMISSION_ID_NUMBER })
  @Min(1, { each: true, message: ROLE_MESSAGES.PERMISSION_ID_INVALID })
  permissionIds: number[];
}
