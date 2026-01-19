import { GlobalConfigOptions } from '@/config/global.config';
import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { AsyncLocalStorage } from 'node:async_hooks';

type CorrelationIdStore = {
  correlationId: string | null;
};

export const correlationIdStore = new AsyncLocalStorage<CorrelationIdStore>();

@Injectable()
export class CorrelationIdContextMiddleWare implements NestMiddleware {
  constructor(private readonly globalConfig: GlobalConfigOptions) {}

  use(req: Request, res: Response, next: NextFunction) {
    const correlationId =
      req.get(this.globalConfig.CORRELATION_ID.HEADER_NAME) ?? null;
    correlationIdStore.run({ correlationId }, () => next());
  }
}
