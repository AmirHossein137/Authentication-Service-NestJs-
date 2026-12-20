import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';
import { AUTH_MESSAGE } from '../constants/auth.message';

@ApiSchema({
  description: 'تایید کد یکبارمصرف برای ورود وبسایت یا مرحله دوم پنل ادمین',
})
export class VerifyOtpDto {
  @ApiProperty({
    description: 'شماره موبایل',
    example: '09121234567',
  })
  @IsString()
  @Matches(/^09\d{9}$/, { message: AUTH_MESSAGE.INVALID_MOBILE })
  mobile: string;

  @ApiProperty({
    description: 'کد یکبارمصرف ۶ رقمی',
    example: '123456',
  })
  @IsString()
  @Length(6, 6, { message: AUTH_MESSAGE.OTP_LENGTH })
  @Matches(/^\d{6}$/, { message: AUTH_MESSAGE.OTP_NUMERIC })
  otp: string;
}
