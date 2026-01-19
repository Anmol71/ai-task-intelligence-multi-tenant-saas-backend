import { Environment } from '@/config/enums/environment.enum';
import { plainToInstance } from 'class-transformer';
import { IsNotEmpty, IsString, validateSync } from 'class-validator';
import { StringValue } from 'ms';

export class JwtConfigOptions {
  @IsNotEmpty()
  @IsString()
  JWT_SECRET: string;

  @IsNotEmpty()
  @IsString()
  JWT_EXPIRES_IN: StringValue;

  static validate(config: JwtConfigOptions) {
    const validatedConfig = plainToInstance(JwtConfigOptions, config, {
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

  static getDefaults(): Partial<JwtConfigOptions> {
    if (process.env.NODE_ENV === Environment.Test) {
      return {
        JWT_SECRET: 'secret',
        JWT_EXPIRES_IN: '10m',
      };
    }

    return {
      JWT_EXPIRES_IN: '15m',
    };
  }

  static configure(): JwtConfigOptions {
    const defaults = JwtConfigOptions.getDefaults();
    const variables = {
      JWT_SECRET: process.env.JWT_SECRET ?? defaults.JWT_SECRET,
      JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? defaults.JWT_EXPIRES_IN,
    } as JwtConfigOptions;

    return JwtConfigOptions.validate(variables);
  }
}
