import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';

import { User } from '../../models/user.model';
import { Transaction } from 'sequelize';
import { BaseRepository } from '../base.repository';
import { ModelCtor } from 'sequelize-typescript';

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(@InjectModel(User) model: ModelCtor<User>) {
    super(model);
  }

  findOneByEmail(
    email: string,
    transaction?: Transaction,
  ): Promise<User | null> {
    return this.model.findOne({
      where: {
        email,
      },
      transaction,
    });
  }

  async changePassword(
    id: string,
    newPasswordHash: string,
    transaction?: Transaction,
  ): Promise<boolean> {
    const updateResult = await this.model.update(
      { passwordHash: newPasswordHash },
      {
        where: { id },
        transaction,
      },
    );

    return updateResult[0] > 0;
  }
}
