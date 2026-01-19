import { Module } from '@nestjs/common';

import { GlobalConfigProvider } from '@/config/global-config.provider';

import { SequelizeConfigProvider } from './sequelize-config.provider';
import { SequelizeConfigService } from './sequelize-config.service';

@Module({
  providers: [
    SequelizeConfigProvider,
    GlobalConfigProvider,
    SequelizeConfigService,
  ],
  exports: [SequelizeConfigService],
})
export class SequelizeConfigModule {}
