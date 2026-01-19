import { Provider } from '@nestjs/common';
import { JwtRefreshConfigOptions } from './jwt-refresh.config';

export const JwtRefreshConfigProvider: Provider = {
  provide: JwtRefreshConfigOptions,
  useValue: JwtRefreshConfigOptions.configure(),
};
