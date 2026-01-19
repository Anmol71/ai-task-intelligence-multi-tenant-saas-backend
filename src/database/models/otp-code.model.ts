import {
  Column,
  DataType,
  ForeignKey,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

import { User } from './user.model';
import { AuditableBaseModel } from './auditable/auditable.base.model';

export type OtpCodeCreationAttributes = Pick<
  OtpCode,
  'code' | 'userId' | 'expiresAt'
>;

@Table({
  tableName: 'otp_codes',
  underscored: true,
})
export class OtpCode extends AuditableBaseModel<
  OtpCode,
  OtpCodeCreationAttributes
> {
  @PrimaryKey
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  code: string;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  @ForeignKey(() => User)
  userId: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  expiresAt: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  verifiedAt?: Date | null;
}
