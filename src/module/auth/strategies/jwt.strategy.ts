import { Injectable, UnauthorizedException } from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from '../auth.service';
import { ConfigService } from '@nestjs/config';
import { AccessTokenPayload } from '../interfaces/token-payload.interface';
import { AUTH_MESSAGE } from '../constants/auth.message';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: AccessTokenPayload) {
    const user = await this.authService.findUserById(Number(payload.sub));

    if (!user) {
      throw new UnauthorizedException(AUTH_MESSAGE.UNAUTHORIZED);
    }

    const roles = user.roles ?? [];
    const rolePermissions = roles.flatMap(
      (role) => role.permissions?.map((permission) => permission.name) ?? [],
    );
    const directPermissions =
      user.permissions?.map((permission) => permission.name) ?? [];

    return {
      id: user.id,
      roles: roles.map((role) => role.name),
      permissions: [...new Set([...rolePermissions, ...directPermissions])],
    };
  }
}
