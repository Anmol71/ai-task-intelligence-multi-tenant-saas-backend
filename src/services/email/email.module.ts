import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';

import { EmailConfigModule } from './config/email-config.module';
import { EmailConfigService } from './config/email-config.service';
import { EmailConfigOptions } from './config/email.config';
import { EmailService } from './email.service';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [EmailConfigModule],
      inject: [EmailConfigService],
      useFactory: (emailConfigService: EmailConfigService) => {
        const emailConfig: EmailConfigOptions =
          emailConfigService.getEmailConfig();

        return {
          transport: {
            host: emailConfig.EMAIL_HOST,
            port: emailConfig.EMAIL_PORT,
            auth: {
              user: emailConfig.EMAIL_USERNAME,
              pass: emailConfig.EMAIL_PASSWORD,
            },
          },
          defaults: {
            from: emailConfig.EMAIL_SENDER,
          },
        };
      },
    }),
  ],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
