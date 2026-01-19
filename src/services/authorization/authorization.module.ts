import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { GlobalConfigProvider } from '@/config/global-config.provider';
import { DatabaseModule } from '@/database/database.module';
import { OtpModule } from '@/services/otp/otp.module';

import { AccessTokenService } from './access-token.service';
import { AuthorizationService } from './authorization.service';
import { JwtRefreshConfigProvider } from './config/jwt-refresh/jwt-refresh-config.provider';
import { JwtConfigProvider } from './config/jwt/jwt-config.provider';
import { RefreshTokenService } from './refresh-token.service';
import { ApiKeyStrategy } from './strategies/api-key.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';

@Module({
  imports: [DatabaseModule, PassportModule, JwtModule.register({}), OtpModule],
  providers: [
    GlobalConfigProvider,
    JwtConfigProvider,
    JwtRefreshConfigProvider,
    LocalStrategy,
    JwtStrategy,
    ApiKeyStrategy,
    AccessTokenService,
    RefreshTokenService,
    AuthorizationService,
  ],
  exports: [AuthorizationService, AccessTokenService, RefreshTokenService],
})
export class AuthorizationModule {}
