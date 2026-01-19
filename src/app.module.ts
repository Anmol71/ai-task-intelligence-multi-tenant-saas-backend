import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';

import { GlobalConfigProvider } from '@/config/global-config.provider';
import { ApiKeyMiddleware } from '@/middlewares/api-key.middleware';
import { CorrelationIdMiddleware } from '@/middlewares/correlation-id.middleware';
import { EmailModule } from '@/services/email/email.module';
import { LoggerModule } from '@/services/logger/logger.module';
import { AuthController } from '@/routes/v1/auth/auth.controller';
import { AuthModule } from '@/routes/v1/auth/auth.module';
import { HealthController } from '@/routes/v1/health/health.controller';
import { HealthModule } from '@/routes/v1/health/health.module';
import { UsersController } from '@/routes/v1/users/users.controller';
import { UsersModule } from '@/routes/v1/users/users.module';
import { CorrelationIdContextMiddleWare } from './middlewares/correlation-id-context.middleware';
import { ApiExceptionModule } from './filters/api-exception/api-exception.module';

@Module({
  imports: [
    ApiExceptionModule,
    AuthModule,
    EmailModule,
    HealthModule,
    LoggerModule,
    UsersModule,
  ],
  providers: [GlobalConfigProvider],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ApiKeyMiddleware)
      // Note: Add the controllers you want tho apply X-Api-Key middleware to.
      .forRoutes(AuthController, HealthController, UsersController);
    consumer
      .apply(CorrelationIdContextMiddleWare, CorrelationIdMiddleware)
      .forRoutes('*splat');
  }
}
