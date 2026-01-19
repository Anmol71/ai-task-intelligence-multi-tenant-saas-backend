import { Injectable } from '@nestjs/common';
import { compare, hash } from 'bcrypt';

import { GlobalConfigOptions } from '@/config/global.config';
import { SaltOrRounds } from '@/lib/constants';

import { type UserInformation } from './types/user-information.type';
import { UserRepository } from '@/database/repositories/users/user.repository';

@Injectable()
export class AuthorizationService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly globalConfig: GlobalConfigOptions,
  ) {}

  async validateUser(
    username: string,
    password: string,
  ): Promise<UserInformation | null> {
    const user = await this.userRepository.findOneByEmail(username);

    if (!user) {
      return null;
    }

    const passwordMatch = await this.comparePassword(
      password,
      user.passwordHash,
    );

    if (!passwordMatch) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      username: `${user.firstName} ${user.lastName}`,
    };
  }

  validateApiKey(apiKey: string): boolean {
    return this.globalConfig.API_KEY.VALUES.includes(apiKey);
  }

  async comparePassword(plainPassword: string, passwordHash: string) {
    return await compare(plainPassword, passwordHash);
  }

  async hashPassword(plainPassword: string) {
    return await hash(plainPassword, SaltOrRounds);
  }
}
