import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CookieOptions } from 'express';
import ms from 'ms';

import { Environment } from '@/config/enums/environment.enum';
import { GlobalConfigOptions } from '@/config/global.config';

import { JwtRefreshConfigOptions } from './config/jwt-refresh/jwt-refresh.config';
import { RefreshTokenPayload } from './types/refresh-token-payload.type';

@Injectable()
export class RefreshTokenService {
  constructor(
    private readonly globalConfig: GlobalConfigOptions,
    private readonly jwtRefreshConfig: JwtRefreshConfigOptions,
    private readonly jwtService: JwtService,
  ) {}

  generateToken(payload: RefreshTokenPayload) {
    return this.jwtService.sign<RefreshTokenPayload>(payload, {
      secret: this.jwtRefreshConfig.JWT_REFRESH_SECRET,
      expiresIn: this.jwtRefreshConfig.JWT_REFRESH_EXPIRES_IN,
    });
  }

  generateCookieOptions(): CookieOptions {
    const expires = new Date();
    expires.setMilliseconds(
      expires.getMilliseconds() +
        ms(this.jwtRefreshConfig.JWT_REFRESH_EXPIRES_IN),
    );

    return {
      secure: this.globalConfig.NODE_ENV !== Environment.Development,
      httpOnly: true,
      sameSite: 'strict',
      path: '/api/v1/auth/refresh-token',
      expires,
    };
  }

  async verify(refreshToken: string) {
    return this.jwtService.verifyAsync(refreshToken, {
      secret: this.jwtRefreshConfig.JWT_REFRESH_SECRET,
    });
  }
}
