import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import passport from 'passport';

import { ApiKeyStrategyName } from '@/lib/constants';

@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    passport.authenticate(
      ApiKeyStrategyName,
      {
        session: false,
      },
      (value: unknown) => {
        if (!value) {
          throw new UnauthorizedException();
        }
        next();
      },
    )(req, res, next);
  }
}
