import { Module } from '@nestjs/common';

import { GlobalConfigProvider } from '@/config/global-config.provider';
import { DatabaseModule } from '@/database/database.module';
import { AuthorizationModule } from '@/services/authorization/authorization.module';
import { OtpModule } from '@/services/otp/otp.module';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { EmailModule } from '@/services/email/email.module';
import { LoggerModule } from '@/services/logger/logger.module';

@Module({
  imports: [
    AuthorizationModule,
    DatabaseModule,
    EmailModule,
    LoggerModule,
    OtpModule,
  ],
  providers: [AuthService, GlobalConfigProvider],
  controllers: [AuthController],
})
export class AuthModule {}
