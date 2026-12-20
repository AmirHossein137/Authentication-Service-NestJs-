import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

@ApiSchema({
  description:
    'ورود مرحله اول پنل ادمین با شماره موبایل و رمز عبور؛ در صورت صحت، کد تایید ارسال می‌شود',
})
export class AdminLoginDto {
  @ApiProperty({
    description: 'شماره موبایل ادمین',
    example: '09121234567',
    pattern: '^09\\d{9}$',
    minLength: 11,
    maxLength: 11,
  })
  @IsString()
  @Matches(/^09\d{9}$/, { message: 'شماره موبایل معتبر نیست' })
  mobile: string;

  @ApiProperty({
    description: 'رمز عبور پنل ادمین',
    example: 'Admin@12345',
    minLength: 8,
    maxLength: 72,
    format: 'password',
  })
  @IsString()
  @MinLength(8, { message: 'رمز عبور باید حداقل ۸ کاراکتر باشد' })
  @MaxLength(72, { message: 'رمز عبور نباید بیشتر از ۷۲ کاراکتر باشد' })
  password: string;
}
