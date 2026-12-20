import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

@ApiSchema({
  description: 'تایید کد یکبارمصرف برای ورود وبسایت یا مرحله دوم پنل ادمین',
})
export class VerifyOtpDto {
  @ApiProperty({
    description: 'شماره موبایل',
    example: '09121234567',
    pattern: '^09\\d{9}$',
    minLength: 11,
    maxLength: 11,
  })
  @IsString()
  @Matches(/^09\d{9}$/, { message: 'شماره موبایل معتبر نیست' })
  mobile: string;

  @ApiProperty({
    description: 'کد یکبارمصرف ۶ رقمی',
    example: '123456',
    pattern: '^\\d{6}$',
    minLength: 6,
    maxLength: 6,
  })
  @IsString()
  @Length(6, 6, { message: 'کد تایید باید ۶ رقم باشد' })
  @Matches(/^\d{6}$/, { message: 'کد تایید باید فقط عدد باشد' })
  otp: string;
}
