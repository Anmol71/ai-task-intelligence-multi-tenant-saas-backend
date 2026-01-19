import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';

import { LocalStrategyName } from '@/lib/constants';

import { AuthorizationService } from '../authorization.service';
import { UserInformation } from '../types/user-information.type';

@Injectable()
export class LocalStrategy extends PassportStrategy(
  Strategy,
  LocalStrategyName,
) {
  constructor(private authService: AuthorizationService) {
    super();
  }

  async validate(username: string, password: string): Promise<UserInformation> {
    const user = await this.authService.validateUser(username, password);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
