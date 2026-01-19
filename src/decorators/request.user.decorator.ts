import { UserInformation } from '@/services/authorization/types/user-information.type';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const RequestUser = createParamDecorator(
  (data: keyof UserInformation, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user: UserInformation = request.user;

    return data ? user?.[data] : user;
  },
);
