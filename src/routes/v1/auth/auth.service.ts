import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Response } from 'express';

import { AuthorizationService } from '@/services/authorization/authorization.service';
import { type UserInformation } from '@/services/authorization/types/user-information.type';
import { EmailService } from '@/services/email/email.service';
import { OtpService } from '@/services/otp/otp.service';

import { GlobalConfigOptions } from '@/config/global.config';
import { AccessTokenService } from '@/services/authorization/access-token.service';
import { RefreshTokenService } from '@/services/authorization/refresh-token.service';
import { RefreshTokenRequestDto } from './dto/refresh-token-request.dto';
import { RefreshTokenResponseDto } from './dto/refresh-token-response.dto';
import { ResetPasswordRequestDto } from './dto/reset-password-request.dto';
import { SendOtpRequestDto } from './dto/send-otp-request.dto';
import { SignInResponseDto } from './dto/sign-in-response.dto';
import { SignUpRequestDto } from './dto/sign-up-request.dto';
import { VerifyOtpRequestDto } from './dto/verify-otp-request.dto';
import { UserRepository } from '@/database/repositories/users/user.repository';
import { OtpCodeRepository } from '@/database/repositories/otp-code/otp-code.repository';
import { LoggerService } from '@/services/logger/logger.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly accessTokenService: AccessTokenService,
    private readonly authorizationService: AuthorizationService,
    private readonly emailService: EmailService,
    private readonly globalConfig: GlobalConfigOptions,
    private readonly otpRepository: OtpCodeRepository,
    private readonly otpService: OtpService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly userRepository: UserRepository,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(AuthService.name);
  }

  async singIn(
    user: UserInformation,
    response: Response,
  ): Promise<SignInResponseDto> {
    const accessToken = this.accessTokenService.generateToken({
      sub: user.id,
      email: user.email,
      username: user.username,
    });

    const refreshToken = this.refreshTokenService.generateToken({
      sub: user.id,
    });

    // Issue Access Token Cookie
    response.cookie(
      this.globalConfig.AUTHORIZATION.COOKIE_NAME,
      accessToken,
      this.accessTokenService.generateCookieOptions(),
    );

    // Issue Refresh Token Cookie
    response.cookie(
      this.globalConfig.AUTHORIZATION.REFRESH_COOKIE_NAME,
      refreshToken,
      this.refreshTokenService.generateCookieOptions(),
    );

    return {
      accessToken,
      refreshToken,
    };
  }

  async signUp(singUpRequest: SignUpRequestDto): Promise<void> {
    const passwordHash = await this.authorizationService.hashPassword(
      singUpRequest.password,
    );

    await this.userRepository.transaction(async (t) => {
      const user = await this.userRepository.findOneByEmail(
        singUpRequest.email,
        t,
      );

      if (user) {
        throw new BadRequestException('User already exists');
      }

      await this.userRepository.create(
        {
          email: singUpRequest.email,
          passwordHash,
          firstName: singUpRequest.firstName,
          lastName: singUpRequest.lastName,
        },
        t,
      );
    });
  }

  async refreshToken(
    refreshTokenRequest: RefreshTokenRequestDto,
    authorizationCookie: string,
    response: Response,
  ): Promise<RefreshTokenResponseDto> {
    // Accept the refresh token either from the payload of the request or from the cookies of the request.
    const refreshTokenValue: string | undefined =
      refreshTokenRequest.refreshToken ?? authorizationCookie ?? undefined;

    if (!refreshTokenValue) {
      throw new UnauthorizedException();
    }

    const payload: { sub: string } =
      await this.refreshTokenService.verify(refreshTokenValue);

    if (!payload) {
      throw new BadRequestException();
    }

    const user = await this.userRepository.findOneById(payload.sub);

    if (!user) {
      throw new UnauthorizedException();
    }

    const accessToken = this.accessTokenService.generateToken({
      sub: user.id,
      email: user.email,
      username: `${user.firstName} ${user.lastName}`,
    });

    const refreshToken = this.refreshTokenService.generateToken({
      sub: user.id,
    });

    // Issue Access Token Cookie
    response.cookie(
      this.globalConfig.AUTHORIZATION.REFRESH_COOKIE_NAME,
      accessToken,
      this.accessTokenService.generateCookieOptions(),
    );

    // Issue Refresh Token Cookie
    response.cookie(
      this.globalConfig.AUTHORIZATION.REFRESH_COOKIE_NAME,
      refreshToken,
      this.refreshTokenService.generateCookieOptions(),
    );

    return {
      accessToken,
      refreshToken,
    };
  }

  signOut(response: Response) {
    // Set an expiration date in the past
    const expires = new Date(0);
    // Issue Access Token Cookie
    response.cookie(this.globalConfig.AUTHORIZATION.COOKIE_NAME, '', {
      ...this.accessTokenService.generateCookieOptions(),
      expires,
    });

    // Issue Refresh Token Cookie
    response.cookie(this.globalConfig.AUTHORIZATION.REFRESH_COOKIE_NAME, '', {
      ...this.refreshTokenService.generateCookieOptions(),
      expires,
    });
  }

  async sendOtp(sendOtpRequest: SendOtpRequestDto) {
    // Search User by email
    const user = await this.userRepository.findOneByEmail(sendOtpRequest.email);

    // If User does not exists, do nothing.
    if (!user) {
      return;
    }

    try {
      // Generate OTP code and store it in DB.
      const otp = await this.otpService.createOtp(user.id);
      // Send OTP trough email.
      await this.emailService.sendForgotPasswordOtpMail(user.email, otp.otp);
    } catch (error) {
      this.loggerService.error('Error sending password recovery email', error, {
        userId: user.id,
      });
    }
  }

  async verifyOtp(verifyOtpRequest: VerifyOtpRequestDto) {
    const user = await this.userRepository.findOneByEmail(
      verifyOtpRequest.email,
    );

    if (!user) {
      throw new UnauthorizedException();
    }

    await this.otpService.verify({
      code: verifyOtpRequest.otp,
      userId: user.id,
    });
  }

  async resetPassword(resetPasswordRequest: ResetPasswordRequestDto) {
    if (
      resetPasswordRequest.confirmPassword !== resetPasswordRequest.password
    ) {
      throw new UnprocessableEntityException(
        'Password and confirm password do not match',
      );
    }

    const passwordHash = await this.authorizationService.hashPassword(
      resetPasswordRequest.password,
    );

    await this.userRepository.transaction(async (t) => {
      const user = await this.userRepository.findOneByEmail(
        resetPasswordRequest.email,
        t,
      );

      if (!user) {
        throw new UnauthorizedException();
      }

      const otp = await this.otpRepository.findOneVerified(
        {
          code: resetPasswordRequest.otp,
          userId: user.id,
        },
        t,
      );

      if (!otp) {
        throw new UnauthorizedException();
      }

      await this.userRepository.changePassword(user.id, passwordHash, t);
    });
  }
}
