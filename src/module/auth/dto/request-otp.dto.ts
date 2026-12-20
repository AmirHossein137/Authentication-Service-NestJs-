import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';

@ApiSchema({
  description: 'درخواست کد تایید برای ورود کاربر وبسایت با شماره موبایل',
})
export class RequestOtpDto {
  @ApiProperty({
    description: 'شماره موبایل کاربر وبسایت',
    example: '09121234567',
    pattern: '^09\\d{9}$',
    minLength: 11,
    maxLength: 11,
  })
  @IsString()
  @Matches(/^09\d{9}$/, { message: 'شماره موبایل معتبر نیست' })
  mobile: string;
}
