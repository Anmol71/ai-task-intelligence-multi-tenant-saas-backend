import { Provider } from '@nestjs/common';

import { GlobalConfigOptions } from './global.config';

export const GlobalConfigProvider: Provider = {
  provide: GlobalConfigOptions,
  useValue: GlobalConfigOptions.configure(),
};
