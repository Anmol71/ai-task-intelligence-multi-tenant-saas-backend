import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { HeaderAPIKeyStrategy as Strategy } from 'passport-headerapikey';

import { GlobalConfigOptions } from '@/config/global.config';
import { ApiKeyStrategyName } from '@/lib/constants';

import { AuthorizationService } from '../authorization.service';

@Injectable()
export class ApiKeyStrategy extends PassportStrategy(
  Strategy,
  ApiKeyStrategyName,
) {
  validate(apiKey: string): unknown {
    return this.authService.validateApiKey(apiKey);
  }

  constructor(
    private readonly authService: AuthorizationService,
    globalConfig: GlobalConfigOptions,
  ) {
    super(
      {
        header: globalConfig.API_KEY.HEADER_NAME,
        prefix: '',
      },
      true,
      // @ts-expect-error there it seems to be a typing error in the
      // package that says that it does not expects a third
      // argument but it's expected
      async (apiKey: string, done: (success: boolean) => void) => {
        if (this.authService.validateApiKey(apiKey)) {
          return done(true);
        }

        return done(false);
      },
    );
  }
}
