import { Module } from '@nestjs/common';

import { GlobalConfigProvider } from './global-config.provider';
import { GlobalConfigService } from './global-config.service';

@Module({
  providers: [GlobalConfigService, GlobalConfigProvider],
  exports: [GlobalConfigService],
})
export class GlobalConfigModule {}
