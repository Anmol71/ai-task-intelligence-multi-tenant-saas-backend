import { Module } from '@nestjs/common';
import { EmailConfigProvider } from './email-config.provider';
import { EmailConfigService } from './email-config.service';

@Module({
  providers: [EmailConfigProvider, EmailConfigService],
  exports: [EmailConfigService],
})
export class EmailConfigModule {}
