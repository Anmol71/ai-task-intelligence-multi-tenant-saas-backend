import { Injectable, UnauthorizedException } from '@nestjs/common';
import ms from 'ms';
import { generate } from 'otp-generator';

import { OtpCodeRepository } from '@/database/repositories/otp-code/otp-code.repository';
import { OtpConfigOptions } from './config/otp.config';

@Injectable()
export class OtpService {
  constructor(
    private readonly otpConfig: OtpConfigOptions,
    private readonly otpCodeRepository: OtpCodeRepository,
  ) {}

  async createOtp(userId: string): Promise<{ otp: string }> {
    const otp = generate(6, {
      digits: true,
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
    });

    const expiresAt = new Date();
    expiresAt.setMilliseconds(
      expiresAt.getMilliseconds() + ms(this.otpConfig.OTP_EXPIRES_IN),
    );

    await this.otpCodeRepository.create({
      code: otp,
      userId,
      expiresAt,
    });

    return {
      otp,
    };
  }

  async verify({ code, userId }: { code: string; userId: string }) {
    return this.otpCodeRepository.transaction(async (t) => {
      const otp = await this.otpCodeRepository.findOne(
        {
          code,
          userId,
          verifiedAt: null,
        },
        t,
      );

      if (!otp) {
        throw new UnauthorizedException();
      }

      const now = new Date();
      if (now > otp.expiresAt) {
        throw new UnauthorizedException();
      }

      await this.otpCodeRepository.markAsVerified(
        {
          code,
          verifiedAt: now,
        },
        t,
      );
    });
  }
}
