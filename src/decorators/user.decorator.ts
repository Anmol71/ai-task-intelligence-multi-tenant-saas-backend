import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import { type AuthenticatedUser } from './types/authenticated-user.type';

export const User = createParamDecorator(
  (data: keyof AuthenticatedUser, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user: AuthenticatedUser = request.user;

    return data ? user?.[data] : user;
  },
);
