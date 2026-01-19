import { Injectable } from '@nestjs/common';
import { GlobalConfigOptions } from './global.config';

@Injectable()
export class GlobalConfigService {
  constructor(private readonly globalConfig: GlobalConfigOptions) {}

  public getGlobalConfig(): GlobalConfigOptions {
    return this.globalConfig;
  }
}
