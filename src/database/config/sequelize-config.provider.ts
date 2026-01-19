import { Provider } from '@nestjs/common';

import { SequelizeConfigOptions } from './sequelize.config';

export const SequelizeConfigProvider: Provider = {
  provide: SequelizeConfigOptions,
  useValue: SequelizeConfigOptions.configure(),
};
