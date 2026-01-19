import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';

import { OtpCode } from '../../models/otp-code.model';
import { BaseRepository } from '../base.repository';
import { ModelCtor } from 'sequelize-typescript';

@Injectable()
export class OtpCodeRepository extends BaseRepository<OtpCode> {
  constructor(@InjectModel(OtpCode) model: ModelCtor<OtpCode>) {
    super(model);
  }

  async markAsVerified(
    { code, verifiedAt }: { code: string; verifiedAt: Date },
    transaction?: Transaction,
  ): Promise<number> {
    const result = await this.model.update(
      { verifiedAt },
      { where: { code }, transaction },
    );
    return result[0];
  }

  async findOneVerified(
    { code, userId }: { code: string; userId: string },
    transaction?: Transaction,
  ): Promise<OtpCode | null> {
    return await this.model.findOne({
      where: {
        code,
        userId,
        [Op.not]: {
          verifiedAt: null,
        },
      },
      transaction,
    });
  }
}
