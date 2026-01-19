import { Column, DataType, PrimaryKey, Table } from 'sequelize-typescript';
import { AuditableBaseModel } from './auditable/auditable.base.model';

export type UserModelCreationAttributes = Pick<
  User,
  'email' | 'passwordHash' | 'firstName' | 'lastName'
>;

@Table({
  tableName: 'users',
  underscored: true,
})
export class User extends AuditableBaseModel<
  User,
  UserModelCreationAttributes
> {
  @PrimaryKey
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    allowNull: false,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  email: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  firstName: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  lastName: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  passwordHash: string;
}
