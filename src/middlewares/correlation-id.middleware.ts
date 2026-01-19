import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { v4 } from 'uuid';

import { GlobalConfigOptions } from '@/config/global.config';

import { correlationIdStore } from './correlation-id-context.middleware';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  constructor(private readonly globalConfig: GlobalConfigOptions) {}

  use(req: Request, res: Response, next: NextFunction) {
    const correlationId =
      req.get(this.globalConfig.CORRELATION_ID.HEADER_NAME) ?? v4();

    if (!req.headers[this.globalConfig.CORRELATION_ID.HEADER_NAME]) {
      req.headers[this.globalConfig.CORRELATION_ID.HEADER_NAME] = correlationId;
    }

    if (!res.get(this.globalConfig.CORRELATION_ID.HEADER_NAME)) {
      res.set(this.globalConfig.CORRELATION_ID.HEADER_NAME, correlationId);
    }

    const context = correlationIdStore.getStore();
    if (!context) {
      throw new Error('CorrectionID context not defined');
    }
    context.correlationId = correlationId;

    next();
  }
}
