import { ApiProperty, ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

@ApiSchema({
  description: 'ایجاد کاربر؛ رمز عبور فقط برای کاربر پنل ادمین ارسال می‌شود',
})
export class CreateUserDto {
  @ApiProperty({
    description: 'شماره موبایل کاربر',
    example: '09121234567',
    maxLength: 11,
  })
  @IsString()
  @Matches(/^09\d{9}$/, { message: 'شماره موبایل معتبر نیست' })
  mobile: string;

  @ApiPropertyOptional({
    description: 'رمز عبور فقط برای کاربر پنل ادمین',
  })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'رمز عبور باید حداقل 6 کاراکتر باشد' })
  @MaxLength(72, { message: 'رمز عبور نباید بیشتر از ۷۲ کاراکتر باشد' })
  password?: string;
}
