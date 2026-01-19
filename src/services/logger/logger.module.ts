import { GlobalConfigModule } from '@/config/global-config.module';
import { Module } from '@nestjs/common';

import { LoggerService } from './logger.service';

@Module({
  imports: [GlobalConfigModule],
  providers: [LoggerService],
  exports: [LoggerService],
})
export class LoggerModule {}
