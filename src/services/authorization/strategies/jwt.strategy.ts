import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { JwtStrategyName } from '@/lib/constants';

import { GlobalConfigOptions } from '@/config/global.config';
import { JwtConfigOptions } from '../config/jwt/jwt.config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, JwtStrategyName) {
  constructor(jwtConfig: JwtConfigOptions, globalConfig: GlobalConfigOptions) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (request: Request) =>
          request.cookies[globalConfig.AUTHORIZATION.COOKIE_NAME],
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtConfig.JWT_SECRET,
    });
  }

  async validate(payload: { sub: string; username: string }) {
    return { id: payload.sub, username: payload.username };
  }
}
