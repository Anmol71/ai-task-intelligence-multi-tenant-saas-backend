import { GlobalConfigOptions } from '@/config/global.config';
import { Injectable } from '@nestjs/common';
import { SequelizeConfigOptions } from './sequelize.config';

@Injectable()
export class SequelizeConfigService {
  constructor(
    private readonly sequelizeConfigOptions: SequelizeConfigOptions,
    private readonly globalConfigOptions: GlobalConfigOptions,
  ) {}

  public getSequelizeConfig(): SequelizeConfigOptions {
    return this.sequelizeConfigOptions;
  }

  public getGlobalConfig(): GlobalConfigOptions {
    return this.globalConfigOptions;
  }
}
