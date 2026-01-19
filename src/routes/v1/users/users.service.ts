import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { AuthorizationService } from '@/services/authorization/authorization.service';
import { LoggerService } from '@/services/logger/logger.service';

import { ChangePasswordRequestDto } from './dto/change-password-request.dto';
import { MeResponseDto } from './dto/me-response.dto';
import { MeUpdateRequestDto } from './dto/me-update-request';
import { UserRepository } from '@/database/repositories/users/user.repository';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly authorizationService: AuthorizationService,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(UsersService.name);
  }

  async me(id: string): Promise<MeResponseDto> {
    this.loggerService.log('Calling user repository');

    const user = await this.userRepository.findOneById(id);

    if (!user) {
      this.loggerService.error('User not found');
      throw new NotFoundException();
    }

    return {
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    };
  }

  async update(id: string, meUpdateRequest: MeUpdateRequestDto): Promise<void> {
    await this.userRepository.transaction(async (t) => {
      const user = await this.userRepository.findOneById(id, t);

      if (!user) {
        throw new NotFoundException();
      }

      await this.userRepository.updateOne(
        id,
        {
          email: meUpdateRequest.email,
          firstName: meUpdateRequest.firstName,
          lastName: meUpdateRequest.lastName,
        },
        t,
      );
    });
  }

  async changePassword(
    id: string,
    changePasswordRequest: ChangePasswordRequestDto,
  ): Promise<void> {
    if (
      changePasswordRequest.confirmPassword !== changePasswordRequest.password
    ) {
      throw new UnprocessableEntityException(
        'Password and confirm password do not match',
      );
    }

    const passwordHash = await this.authorizationService.hashPassword(
      changePasswordRequest.password,
    );

    await this.userRepository.transaction(async (t) => {
      const user = await this.userRepository.findOneById(id, t);

      if (!user) {
        throw new NotFoundException();
      }

      const passwordMatch = await this.authorizationService.comparePassword(
        changePasswordRequest.oldPassword,
        user.passwordHash,
      );

      if (!passwordMatch) {
        throw new UnauthorizedException();
      }

      await this.userRepository.changePassword(user.id, passwordHash, t);
    });
  }
}
