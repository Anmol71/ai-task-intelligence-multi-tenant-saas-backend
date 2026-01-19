import { Injectable } from '@nestjs/common';
import { CreationAttributes, Transaction, WhereOptions } from 'sequelize';
import { Model, ModelCtor } from 'sequelize-typescript';

@Injectable()
export abstract class BaseRepository<
  M extends Model<M, CreationAttributes<M>>,
> {
  constructor(protected readonly model: ModelCtor<M>) {}

  create(data: CreationAttributes<M>, transaction?: Transaction): Promise<M> {
    return this.model.create(data, {
      transaction,
    });
  }

  bulkCreate(
    data: CreationAttributes<M>[],
    transaction?: Transaction,
  ): Promise<M[]> {
    return this.model.bulkCreate(data, { transaction });
  }

  async transaction<T>(fn: (t: Transaction) => PromiseLike<T>): Promise<T> {
    if (!this.model.sequelize) {
      throw new Error('Model sequelize not defined');
    }

    return this.model.sequelize.transaction((t) => fn(t));
  }

  async updateOne(
    id: string,
    data: Partial<M>,
    transaction?: Transaction,
  ): Promise<boolean> {
    const primaryKeyField = this.model.primaryKeyAttribute;

    if (!primaryKeyField) {
      throw new Error('Primary key not defined on model');
    }

    const [affectedCount] = await this.model.update(data, {
      transaction,
      where: { [primaryKeyField]: id } as WhereOptions<M>,
    });

    return affectedCount > 0;
  }

  async updateBy(
    where: WhereOptions<M>,
    data: Partial<M>,
    transaction?: Transaction,
  ): Promise<boolean> {
    const [affectedCount] = await this.model.update(data, {
      transaction,
      where,
    });

    return affectedCount > 0;
  }

  findOneById(id: string, transaction?: Transaction): Promise<M | null> {
    return this.model.findByPk(id, {
      nest: true,
      raw: true,
      transaction,
    });
  }

  findOne(
    where: WhereOptions<M>,
    transaction?: Transaction,
  ): Promise<M | null> {
    return this.model.findOne({
      nest: true,
      raw: true,
      transaction,
      where,
    });
  }

  findAll(where?: WhereOptions<M>, transaction?: Transaction): Promise<M[]> {
    return this.model.findAll({
      nest: true,
      raw: true,
      transaction,
      where,
    });
  }

  async exists(
    where: WhereOptions,
    transaction?: Transaction,
  ): Promise<boolean> {
    const count = await this.model.count({ transaction, where });

    return count > 0;
  }

  async restore(id: string, transaction?: Transaction): Promise<void> {
    if (!this.model.options.paranoid) {
      throw new Error('Restore is only supported for paranoid models');
    }
    await this.model.restore({ transaction, where: { id } as WhereOptions });
  }

  delete(
    options: { force?: boolean; where: WhereOptions },
    transaction?: Transaction,
  ): Promise<number> {
    const isParanoid = this.model.options.paranoid ?? false;
    const { force, where } = options;

    if (isParanoid) {
      return this.model.destroy({
        transaction,
        where,
        force: force ?? false,
      });
    }

    return this.model.destroy({
      transaction,
      where,
    });
  }
}
