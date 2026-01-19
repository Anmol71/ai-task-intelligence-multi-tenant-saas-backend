import { plainToInstance, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
  validateSync,
} from 'class-validator';

import { Environment } from './enums/environment.enum';

export class AuthorizationConfigOptions {
  @IsString()
  @IsNotEmpty()
  COOKIE_NAME: string;

  @IsString()
  @IsNotEmpty()
  REFRESH_COOKIE_NAME: string;
}

export class CorsConfigOptions {
  @IsBoolean()
  ENABLED: boolean;

  @ValidateIf((c) => Boolean(c.ENABLED))
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @ArrayMinSize(1)
  ALLOWED_ORIGINS: string[];
}

export class ApiKeyConfigOptions {
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  VALUES: string[];

  @IsString()
  @IsOptional()
  HEADER_NAME: string;
}

export class CorrelationIdConfigOptions {
  @IsString()
  @IsOptional()
  HEADER_NAME: string;
}

export class GlobalConfigOptions {
  @IsEnum(Environment)
  NODE_ENV: Environment;

  @IsNumber()
  @Min(0)
  @Max(65535)
  PORT: number;

  @ValidateNested()
  @Type(() => ApiKeyConfigOptions)
  API_KEY: ApiKeyConfigOptions;

  @ValidateNested()
  @Type(() => CorsConfigOptions)
  CORS: CorsConfigOptions;

  @ValidateNested()
  @Type(() => AuthorizationConfigOptions)
  AUTHORIZATION: AuthorizationConfigOptions;

  @IsString()
  @IsOptional()
  APP_NAME: string;

  @ValidateNested()
  @Type(() => CorrelationIdConfigOptions)
  CORRELATION_ID: CorrelationIdConfigOptions;

  static validate(config: GlobalConfigOptions) {
    const validatedConfig = plainToInstance(GlobalConfigOptions, config, {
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

  static getDefaults(): Partial<GlobalConfigOptions> {
    if (process.env.NODE_ENV === Environment.Test) {
      return {
        API_KEY: {
          HEADER_NAME: 'X-Api-Key',
          VALUES: ['test-api-key'],
        },
        AUTHORIZATION: {
          COOKIE_NAME: 'access_token',
          REFRESH_COOKIE_NAME: 'refresh_token',
        },
        APP_NAME: 'Testing',
        CORRELATION_ID: {
          HEADER_NAME: 'X-Correlation-Id',
        },
        CORS: {
          ENABLED: false,
          ALLOWED_ORIGINS: [],
        },
      };
    }

    return {
      API_KEY: {
        VALUES: [],
        HEADER_NAME: 'X-Api-Key',
      },
      AUTHORIZATION: {
        COOKIE_NAME: 'access_token',
        REFRESH_COOKIE_NAME: 'refresh_token',
      },
      APP_NAME: 'NestJS Boilerplate',
      CORRELATION_ID: {
        HEADER_NAME: 'X-Correlation-Id',
      },
      CORS: {
        ENABLED: false,
        ALLOWED_ORIGINS: [],
      },
    };
  }

  static configure(): GlobalConfigOptions {
    const defaults = this.getDefaults();
    const variables = {
      PORT: Number(process.env.PORT || 3000),
      NODE_ENV: process.env.NODE_ENV as Environment,
      API_KEY: {
        VALUES: process.env.API_KEY_VALUES
          ? process.env.API_KEY_VALUES.split(',')
          : defaults.API_KEY?.VALUES,
        HEADER_NAME:
          process.env.API_KEY_HEADER_NAME ?? defaults.API_KEY?.HEADER_NAME,
      },
      CORS: {
        ENABLED: process.env.CORS_ENABLED
          ? process.env.CORS_ENABLED === 'true'
          : defaults.CORS?.ENABLED,
        ALLOWED_ORIGINS: process.env.CORS_ALLOWED_ORIGINS
          ? process.env.CORS_ALLOWED_ORIGINS.split(',')
          : defaults.CORS?.ALLOWED_ORIGINS,
      },
      AUTHORIZATION: {
        COOKIE_NAME:
          process.env.AUTHORIZATION_COOKIE_NAME ??
          defaults.AUTHORIZATION?.COOKIE_NAME,
        REFRESH_COOKIE_NAME:
          process.env.AUTHORIZATION_REFRESH_COOKIE_NAME ??
          defaults.AUTHORIZATION?.REFRESH_COOKIE_NAME,
      },
      APP_NAME: process.env.APP_NAME ?? defaults.APP_NAME,
      CORRELATION_ID: {
        HEADER_NAME:
          process.env.CORRELATION_ID_HEADER_NAME ??
          defaults.CORRELATION_ID?.HEADER_NAME,
      },
    } as GlobalConfigOptions;

    return GlobalConfigOptions.validate(variables);
  }
}
