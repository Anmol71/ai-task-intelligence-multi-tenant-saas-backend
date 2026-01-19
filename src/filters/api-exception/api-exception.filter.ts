import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { LoggerService } from '@/services/logger/logger.service';
import { UniqueConstraintError } from 'sequelize';
import { INTERNAL_SERVER_ERROR } from '@/lib/errors.constants';

export interface HttpExceptionResponse {
  error?: string;
  message: string | string[];
  statusCode: number;
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly loggerService: LoggerService) {
    this.loggerService.setContext(ApiExceptionFilter.name);
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response: Response = context.getResponse();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      return response.status(status).json(exception.getResponse());
    }

    if (exception instanceof UniqueConstraintError) {
      const value = exception.errors[0]?.value;
      const message = `The value '${value}' is duplicated and the field does not accept duplicate values.`;
      const apiResponse: HttpExceptionResponse = {
        error: message,
        message,
        statusCode: HttpStatus.CONFLICT,
      };

      return response.status(HttpStatus.CONFLICT).json(apiResponse);
    }

    this.loggerService.error('fdasfa', exception as Error, {
      someId: 'Donaldo',
    });
    const status = HttpStatus.INTERNAL_SERVER_ERROR;
    const errorMessage =
      exception instanceof Error && exception.message
        ? exception.message
        : INTERNAL_SERVER_ERROR;

    const apiResponse: HttpExceptionResponse = {
      error: errorMessage,
      message: errorMessage,
      statusCode: status,
    };

    return response.status(status).json(apiResponse);
  }
}
