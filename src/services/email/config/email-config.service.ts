import { Injectable } from '@nestjs/common';
import { EmailConfigOptions } from './email.config';

@Injectable()
export class EmailConfigService {
  constructor(private readonly emailConfig: EmailConfigOptions) {}

  public getEmailConfig(): EmailConfigOptions {
    return this.emailConfig;
  }
}
