import { Environment } from '@/config/enums/environment.enum';
import { plainToInstance } from 'class-transformer';
import { IsNotEmpty, IsString, validateSync } from 'class-validator';
import { StringValue } from 'ms';

export class JwtRefreshConfigOptions {
  @IsNotEmpty()
  @IsString()
  JWT_REFRESH_SECRET: string;

  @IsNotEmpty()
  @IsString()
  JWT_REFRESH_EXPIRES_IN: StringValue;

  static validate(config: JwtRefreshConfigOptions) {
    const validatedConfig = plainToInstance(JwtRefreshConfigOptions, config, {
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

  static getDefaults(): Partial<JwtRefreshConfigOptions> {
    if (process.env.NODE_ENV === Environment.Test) {
      return {
        JWT_REFRESH_SECRET: 'secret',
        JWT_REFRESH_EXPIRES_IN: '10m',
      };
    }
    return {
      JWT_REFRESH_EXPIRES_IN: '30d',
    };
  }

  static configure(): JwtRefreshConfigOptions {
    const defaults = this.getDefaults();
    const variables = {
      JWT_REFRESH_SECRET:
        process.env.JWT_REFRESH_SECRET ?? defaults.JWT_REFRESH_SECRET,
      JWT_REFRESH_EXPIRES_IN:
        process.env.JWT_REFRESH_EXPIRES_IN ?? defaults.JWT_REFRESH_EXPIRES_IN,
    } as JwtRefreshConfigOptions;

    return JwtRefreshConfigOptions.validate(variables);
  }
}
