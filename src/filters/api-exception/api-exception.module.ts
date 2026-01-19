import { Module } from '@nestjs/common';
import { LoggerModule } from '@/services/logger/logger.module';
import { ApiExceptionFilter } from './api-exception.filter';

@Module({
  exports: [ApiExceptionFilter],
  imports: [LoggerModule],
  providers: [ApiExceptionFilter],
})
export class ApiExceptionModule {}
