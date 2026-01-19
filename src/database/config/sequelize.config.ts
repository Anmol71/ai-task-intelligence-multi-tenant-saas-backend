import { Environment } from '@/config/enums/environment.enum';
import { plainToInstance } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  Min,
  validateSync,
} from 'class-validator';
import { Dialect } from 'sequelize';

export class SequelizeConfigOptions {
  @IsString()
  @IsNotEmpty()
  DATABASE_DIALECT: Dialect;

  @IsNotEmpty()
  DATABASE_NAME: string;

  @IsNotEmpty()
  DATABASE_HOST: string;

  @IsNumber()
  @Min(0)
  @Max(65535)
  DATABASE_PORT: number;

  @IsNotEmpty()
  DATABASE_USERNAME: string;

  @IsNotEmpty()
  DATABASE_PASSWORD: string;

  static validate(config: SequelizeConfigOptions) {
    const validatedConfig = plainToInstance(SequelizeConfigOptions, config, {
      enableImplicitConversion: true,
    });
    const errors = validateSync(validatedConfig, {
      skipMissingProperties: false,
    });

    if (errors.length > 0) {
      throw new Error(errors.toString());
    }
    return validatedConfig;
  }

  static getDefaults(): Partial<SequelizeConfigOptions> {
    if (process.env.NODE_ENV === Environment.Test) {
      return {
        DATABASE_DIALECT: 'postgres',
        DATABASE_NAME: 'test_db',
        DATABASE_HOST: 'localhost',
        DATABASE_PORT: 5433,
        DATABASE_USERNAME: 'test_user',
        DATABASE_PASSWORD: 'test_password',
      };
    }

    return {};
  }

  static configure(): SequelizeConfigOptions {
    const defaults = this.getDefaults();
    const variables = {
      DATABASE_DIALECT:
        (process.env.DATABASE_DIALECT as Dialect) ?? defaults.DATABASE_DIALECT,
      DATABASE_NAME: process.env.DATABASE_NAME ?? defaults.DATABASE_NAME,
      DATABASE_HOST: process.env.DATABASE_HOST ?? defaults.DATABASE_HOST,
      DATABASE_PORT: Number(
        process.env.DATABASE_PORT ?? defaults.DATABASE_PORT,
      ),
      DATABASE_USERNAME:
        process.env.DATABASE_USERNAME ?? defaults.DATABASE_USERNAME,
      DATABASE_PASSWORD:
        process.env.DATABASE_PASSWORD ?? defaults.DATABASE_PASSWORD,
    } as SequelizeConfigOptions;

    return SequelizeConfigOptions.validate(variables);
  }
}
