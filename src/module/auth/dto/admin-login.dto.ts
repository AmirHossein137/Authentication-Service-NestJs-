import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { AUTH_MESSAGE } from '../constants/auth.message';

@ApiSchema({
  description:
    'ورود مرحله اول پنل ادمین با شماره موبایل و رمز عبور؛ در صورت صحت، کد تایید ارسال می‌شود',
})
export class AdminLoginDto {
  @ApiProperty({
    description: 'شماره موبایل ادمین',
    example: '09121234567',
  })
  @IsString()
  @Matches(/^09\d{9}$/, { message: AUTH_MESSAGE.INVALID_MOBILE })
  mobile: string;

  @ApiProperty({
    description: 'رمز عبور پنل ادمین',
    example: 'Admin@12345',
  })
  @IsString()
  @MinLength(8, { message: AUTH_MESSAGE.PASSWORD_MIN_LENGTH })
  @MaxLength(72, { message: AUTH_MESSAGE.PASSWORD_MAX_LENGTH })
  password: string;
}
