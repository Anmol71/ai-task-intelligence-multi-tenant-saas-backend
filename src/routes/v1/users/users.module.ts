import { Module } from '@nestjs/common';

import { DatabaseModule } from '@/database/database.module';
import { AuthorizationModule } from '@/services/authorization/authorization.module';
import { LoggerModule } from '@/services/logger/logger.module';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [DatabaseModule, AuthorizationModule, LoggerModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
