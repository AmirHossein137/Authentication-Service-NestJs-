import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash } from 'crypto';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import {
  AccessTokenPayload,
  RefreshTokenPayload,
} from './interfaces/token-payload.interface';
import { AUTH_MESSAGE } from './constants/auth.message';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  findUserById(id: number) {
    return this.userRepository.findOne({
      where: { id },
      relations: { roles: { permissions: true }, permissions: true },
    });
  }

  signAccessToken(userId: number) {
    const payload: AccessTokenPayload = { sub: userId };

    return this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.getExpiresIn('JWT_ACCESS_EXPIRES_IN'),
    });
  }

  signRefreshToken(userId: number) {
    const payload: RefreshTokenPayload = { sub: userId };

    return this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.getExpiresIn('JWT_REFRESH_EXPIRES_IN'),
    });
  }

  private getExpiresIn(
    key: 'JWT_ACCESS_EXPIRES_IN' | 'JWT_REFRESH_EXPIRES_IN',
  ): JwtSignOptions['expiresIn'] {
    return this.configService.getOrThrow(key) as JwtSignOptions['expiresIn'];
  }

  async issueTokens(user: User) {
    const accessToken = await this.signAccessToken(user.id);
    const refreshToken = await this.signRefreshToken(user.id);
    const payload = this.jwtService.decode<RefreshTokenPayload & { exp: number }>(
      refreshToken,
    );

    const newRT = this.refreshTokenRepository.create({
      tokenHash: this.hashToken(refreshToken),
      expiresAt: new Date(payload.exp * 1000),
      revokedAt: null,
      user,
    });
    
    await this.refreshTokenRepository.save(newRT);

    return {
      accessToken,
      refreshToken,
    };
  }

  hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  async verifyRefreshToken(token: string) {
    try {
      return await this.jwtService.verifyAsync<RefreshTokenPayload>(token, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException(AUTH_MESSAGE.INVALID_REFRESH_TOKEN);
    }
  }
}
