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

export class EmailConfigOptions {
  @IsString()
  @IsNotEmpty()
  EMAIL_HOST: string;

  @IsNumber()
  @Min(0)
  @Max(65535)
  EMAIL_PORT: number;

  @IsString()
  @IsNotEmpty()
  EMAIL_USERNAME: string;

  @IsString()
  @IsNotEmpty()
  EMAIL_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  EMAIL_SENDER: string;

  static validate(config: EmailConfigOptions) {
    const validatedConfig = plainToInstance(EmailConfigOptions, config, {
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

  static getDefaultValues(): Partial<EmailConfigOptions> {
    if (process.env.NODE_ENV === Environment.Test) {
      return {
        EMAIL_HOST: 'smtp.example.com',
        EMAIL_PORT: 2000,
        EMAIL_USERNAME: 'user',
        EMAIL_PASSWORD: 'password',
        EMAIL_SENDER: 'sender@example',
      };
    }

    return {};
  }

  static configure(): EmailConfigOptions {
    const defaults = this.getDefaultValues();
    const variables = {
      EMAIL_HOST: process.env.EMAIL_HOST ?? defaults.EMAIL_HOST,
      EMAIL_PORT: Number(process.env.EMAIL_PORT ?? defaults.EMAIL_PORT),
      EMAIL_USERNAME: process.env.EMAIL_USERNAME ?? defaults.EMAIL_USERNAME,
      EMAIL_PASSWORD: process.env.EMAIL_PASSWORD ?? defaults.EMAIL_PASSWORD,
      EMAIL_SENDER: process.env.EMAIL_SENDER ?? defaults.EMAIL_SENDER,
    } as EmailConfigOptions;

    return EmailConfigOptions.validate(variables);
  }
}
