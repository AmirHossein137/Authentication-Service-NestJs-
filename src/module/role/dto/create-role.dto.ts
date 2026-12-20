import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ROLE_MESSAGES } from '../constants/role.message';

@ApiSchema({
  description: 'ایجاد نقش با نام یکتا و عنوان نمایشی',
})
export class CreateRoleDto {
  @ApiProperty({
    description: 'نام یکتای نقش',
    example: 'editor',
  })
  @IsString({ message: ROLE_MESSAGES.NAME_REQUIRED })
  @MinLength(2, { message: ROLE_MESSAGES.NAME_REQUIRED })
  @MaxLength(50, { message: ROLE_MESSAGES.NAME_INVALID })
  @Matches(/^[a-z][a-z0-9_-]*$/, { message: ROLE_MESSAGES.NAME_INVALID })
  name: string;

  @ApiProperty({
    description: 'عنوان نمایشی نقش',
    example: 'ویرایشگر',
  })
  @IsString({ message: ROLE_MESSAGES.TITLE_REQUIRED })
  @MinLength(2, { message: ROLE_MESSAGES.TITLE_REQUIRED })
  @MaxLength(100, { message: ROLE_MESSAGES.TITLE_REQUIRED })
  title: string;
}
