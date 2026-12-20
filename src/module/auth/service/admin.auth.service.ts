import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomInt } from 'crypto';
import { IsNull, Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { RefreshToken } from '../entities/refresh-token.entity';
import { Otp } from '../entities/otp.entity';
import { AdminLoginDto } from '../dto/admin-login.dto';
import { VerifyOtpDto } from '../dto/verify-otp.dto';
import { AUTH_MESSAGE } from '../constants/auth.message';
import { OtpPurpose } from '../enums/purpose.enum';
import { AuthService } from '../auth.service';
import * as bcrypt from 'bcrypt';

const OTP_EXPIRES_IN_MS = 2 * 60 * 1000;
const OTP_SALT_ROUNDS = 10;
const OTP_MAX_ATTEMPTS = 5;

@Injectable()
export class AdminAuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Otp)
    private readonly otpRepository: Repository<Otp>,
    private readonly authService: AuthService,
  ) {}

  async loginAdmin(adminLoginDto: AdminLoginDto) {
    const { mobile, password } = adminLoginDto;

    const user = await this.userRepository.findOne({
      where: {
        mobile,
      },
    });

    if (!user?.password) {
      throw new UnauthorizedException(AUTH_MESSAGE.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException(AUTH_MESSAGE.INVALID_CREDENTIALS);
    }

    const otp = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const codeHash = await bcrypt.hash(otp, OTP_SALT_ROUNDS);

    await this.otpRepository.update(
      {
        mobile,
        purpose: OtpPurpose.ADMIN_LOGIN,
        consumedAt: IsNull(),
      },
      { consumedAt: new Date() },
    );

    const newOtp = this.otpRepository.create({
      mobile,
      codeHash,
      purpose: OtpPurpose.ADMIN_LOGIN,
      attempts: 0,
      expiresAt: new Date(Date.now() + OTP_EXPIRES_IN_MS),
      consumedAt: null,
      user,
    });

    await this.otpRepository.save(newOtp);

    return { otp };
  }

  async verifyAdminOtp(verifyOtpDto: VerifyOtpDto) {
    const { mobile, otp } = verifyOtpDto;

    const otpRecord = await this.otpRepository.findOne({
      where: {
        mobile,
        purpose: OtpPurpose.ADMIN_LOGIN,
        consumedAt: IsNull(),
      },
      order: { created_at: 'DESC' },
      relations: { user: true },
    });

    if (!otpRecord) {
      throw new UnauthorizedException(AUTH_MESSAGE.INVALID_OTP);
    }

    if (otpRecord.expiresAt.getTime() <= Date.now()) {
      otpRecord.consumedAt = new Date();
      await this.otpRepository.save(otpRecord);
      throw new UnauthorizedException(AUTH_MESSAGE.OTP_EXPIRED);
    }

    if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
      otpRecord.consumedAt = new Date();
      await this.otpRepository.save(otpRecord);
      throw new UnauthorizedException(AUTH_MESSAGE.INVALID_OTP);
    }

    const isOtpValid = await bcrypt.compare(otp, otpRecord.codeHash);

    if (!isOtpValid) {
      otpRecord.attempts += 1;

      if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
        otpRecord.consumedAt = new Date();
      }

      await this.otpRepository.save(otpRecord);
      throw new UnauthorizedException(AUTH_MESSAGE.INVALID_OTP);
    }

    const user =
      otpRecord.user ??
      (await this.userRepository.findOne({
        where: { mobile },
      }));

    if (!user?.password) {
      throw new UnauthorizedException(AUTH_MESSAGE.INVALID_CREDENTIALS);
    }

    otpRecord.consumedAt = new Date();
    await this.otpRepository.save(otpRecord);

    return this.authService.issueTokens(user);
  }
}
