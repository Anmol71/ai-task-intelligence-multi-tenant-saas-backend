import {
  Model,
  DeletedAt,
  Column,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { User } from '@/database/models/user.model';
import { CreationAttributes } from 'sequelize';
import { AuditableUserModel } from './auditable.user.model';

export abstract class AuditableParanoidModel<
  TModel extends Model<TModel, CreationAttributes<TModel>>,
  TCreate extends CreationAttributes<TModel>,
> extends AuditableUserModel<TModel, TCreate> {
  @ForeignKey(() => User)
  @Column({
    allowNull: true,
    type: DataType.UUID,
  })
  deletedBy!: string | null;

  @DeletedAt
  deletedAt!: Date | null;
}
