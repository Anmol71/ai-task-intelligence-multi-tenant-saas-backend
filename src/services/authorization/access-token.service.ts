import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CookieOptions } from 'express';
import ms from 'ms';

import { Environment } from '@/config/enums/environment.enum';
import { GlobalConfigOptions } from '@/config/global.config';

import { JwtConfigOptions } from './config/jwt/jwt.config';
import { AccessTokenPayload } from './types/access-token-payload.type';

@Injectable()
export class AccessTokenService {
  constructor(
    private readonly globalConfig: GlobalConfigOptions,
    private readonly jwtConfig: JwtConfigOptions,
    private readonly jwtService: JwtService,
  ) {}

  generateToken(payload: AccessTokenPayload) {
    return this.jwtService.sign<AccessTokenPayload>(payload, {
      secret: this.jwtConfig.JWT_SECRET,
      expiresIn: this.jwtConfig.JWT_EXPIRES_IN,
    });
  }

  generateCookieOptions(): CookieOptions {
    const expires = new Date();
    expires.setMilliseconds(
      expires.getMilliseconds() + ms(this.jwtConfig.JWT_EXPIRES_IN),
    );

    return {
      secure: this.globalConfig.NODE_ENV !== Environment.Development,
      httpOnly: true,
      sameSite: 'strict',
      expires,
    };
  }
}
