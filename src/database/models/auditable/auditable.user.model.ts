import { Model, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { User } from '@/database/models/user.model';
import { CreationAttributes } from 'sequelize';
import { AuditableBaseModel } from './auditable.base.model';

export abstract class AuditableUserModel<
  TModel extends Model<TModel, CreationAttributes<TModel>>,
  TCreate extends CreationAttributes<TModel>,
> extends AuditableBaseModel<TModel, TCreate> {
  @ForeignKey(() => User)
  @Column({
    allowNull: true,
    type: DataType.UUID,
  })
  createdBy!: string;

  @ForeignKey(() => User)
  @Column({
    allowNull: true,
    type: DataType.UUID,
  })
  updatedBy!: string | null;
}
