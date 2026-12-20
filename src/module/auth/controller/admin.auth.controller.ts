import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminAuthService } from '../service/admin.auth.service';
import { AdminLoginDto } from '../dto/admin-login.dto';
import { VerifyOtpDto } from '../dto/verify-otp.dto';
import { Public } from '../decorator/public.decorator';
import { AUTH_MESSAGE } from '../constants/auth.message';

@ApiTags('admin-auth')
@Controller('auth/admin')
export class AdminAuthController {
  constructor(private readonly adminAuthService: AdminAuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: AUTH_MESSAGE.ADMIN_LOGIN_SUMMARY })
  async login(@Body() adminLoginDto: AdminLoginDto) {
    const data = await this.adminAuthService.loginAdmin(adminLoginDto);

    return {
      ...data,
      message: AUTH_MESSAGE.OTP_SENT,
    };
  }

  @Public()
  @Post('verify')
  @ApiOperation({ summary: AUTH_MESSAGE.ADMIN_VERIFY_SUMMARY })
  async verify(@Body() verifyOtpDto: VerifyOtpDto) {
    const data = await this.adminAuthService.verifyAdminOtp(verifyOtpDto);

    return {
      ...data,
      message: AUTH_MESSAGE.LOGIN_SUCCESS,
    };
  }
}
