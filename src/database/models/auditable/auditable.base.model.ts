import { Model, CreatedAt, UpdatedAt } from 'sequelize-typescript';
import { CreationAttributes } from 'sequelize';

export abstract class AuditableBaseModel<
  TModel extends Model<TModel, CreationAttributes<TModel>>,
  TCreate extends CreationAttributes<TModel>,
> extends Model<TModel, TCreate> {
  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;
}
