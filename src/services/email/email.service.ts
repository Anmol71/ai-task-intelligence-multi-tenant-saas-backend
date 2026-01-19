import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { SentMessageInfo } from 'nodemailer';

@Injectable()
export class EmailService {
  constructor(private readonly mailService: MailerService) {}

  async sendForgotPasswordOtpMail(
    to: string,
    otp: string,
  ): Promise<SentMessageInfo> {
    return await this.mailService.sendMail({
      to,
      subject: 'OTP for your Forgot Password verification',
      text: `Use the following one-time password (OTP) to reset your password: ${otp}`,
    });
  }
}
