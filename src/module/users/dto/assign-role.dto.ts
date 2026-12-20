import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

@ApiSchema({
  description: 'اعطای نقش به کاربر با شناسه کاربر و شناسه نقش',
})
export class AssignRoleDto {
  @ApiProperty({
    description: 'شناسه کاربر',
    example: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'شناسه کاربر باید عدد باشد' })
  @Min(1, { message: 'شناسه کاربر معتبر نیست' })
  userId: number;

  @ApiProperty({
    description: 'شناسه نقش',
    example: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'شناسه نقش باید عدد باشد' })
  @Min(1, { message: 'شناسه نقش معتبر نیست' })
  roleId: number;
}
