import { Environment } from '@/config/enums/environment.enum';
import { plainToInstance } from 'class-transformer';
import { IsString, validateSync } from 'class-validator';
import { StringValue } from 'ms';

export class OtpConfigOptions {
  /** expressed in seconds or a string describing a time span [zeit/ms](https://github.com/zeit/ms.js).  Eg: 60, "2 days", "10h", "7d" */
  @IsString()
  OTP_EXPIRES_IN: StringValue;

  static validate(config: OtpConfigOptions) {
    const validatedConfig = plainToInstance(OtpConfigOptions, config, {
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

  static getDefaultValues(): Partial<OtpConfigOptions> {
    if (process.env.NODE_ENV === Environment.Test) {
      return {
        OTP_EXPIRES_IN: '10m',
      };
    }

    return {};
  }

  static configure() {
    const defaults = this.getDefaultValues();
    const variables = {
      OTP_EXPIRES_IN: process.env.OTP_EXPIRES_IN ?? defaults.OTP_EXPIRES_IN,
    } as OtpConfigOptions;

    return OtpConfigOptions.validate(variables);
  }
}
