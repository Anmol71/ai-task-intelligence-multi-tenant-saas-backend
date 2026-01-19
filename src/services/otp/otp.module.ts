import { Module } from '@nestjs/common';

import { DatabaseModule } from '@/database/database.module';

import { OtpConfigProvider } from './config/otp-config.provider';
import { OtpService } from './otp.service';

@Module({
  imports: [DatabaseModule],
  providers: [OtpConfigProvider, OtpService],
  exports: [OtpService],
})
export class OtpModule {}
