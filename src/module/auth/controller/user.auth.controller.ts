import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserAuthService } from '../service/user.auth.service';
import { RequestOtpDto } from '../dto/request-otp.dto';
import { VerifyOtpDto } from '../dto/verify-otp.dto';
import { Public } from '../decorator/public.decorator';
import { AUTH_MESSAGE } from '../constants/auth.message';

@ApiTags('user-auth')
@Controller('auth')
export class UserAuthController {
  constructor(private readonly userAuthService: UserAuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: AUTH_MESSAGE.USER_LOGIN_SUMMARY })
  async login(@Body() requestOtpDto: RequestOtpDto) {
    const data = await this.userAuthService.requestOtp(requestOtpDto);

    return {
      ...data,
      message: AUTH_MESSAGE.OTP_SENT,
    };
  }

  @Public()
  @Post('verify')
  @ApiOperation({ summary: AUTH_MESSAGE.USER_VERIFY_SUMMARY })
  async verify(@Body() verifyOtpDto: VerifyOtpDto) {
    const data = await this.userAuthService.verifyOtp(verifyOtpDto);

    return {
      ...data,
      message: AUTH_MESSAGE.LOGIN_SUCCESS,
    };
  }
}
