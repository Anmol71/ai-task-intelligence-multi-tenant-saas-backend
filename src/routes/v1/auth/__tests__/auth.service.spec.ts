import {
  BadRequestException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { Response } from 'express';

import { createTestingModule } from '@/__tests__/__fixtures__/app.mocks';
import { GlobalConfigOptions } from '@/config/global.config';
import { Environment } from '@/config/enums/environment.enum';
import { OtpCodeRepository } from '@/database/repositories/otp-code/otp-code.repository';
import { UserRepository } from '@/database/repositories/users/user.repository';
import { AccessTokenService } from '@/services/authorization/access-token.service';
import { AuthorizationService } from '@/services/authorization/authorization.service';
import { RefreshTokenService } from '@/services/authorization/refresh-token.service';
import { EmailService } from '@/services/email/email.service';
import { OtpService } from '@/services/otp/otp.service';
import { AuthService } from '../auth.service';
import { RefreshTokenRequestDto } from '../dto/refresh-token-request.dto';
import { ResetPasswordRequestDto } from '../dto/reset-password-request.dto';
import { SendOtpRequestDto } from '../dto/send-otp-request.dto';
import { SignUpRequestDto } from '../dto/sign-up-request.dto';
import { VerifyOtpRequestDto } from '../dto/verify-otp-request.dto';
import { LoggerService } from '@/services/logger/logger.service';

describe('AuthService', () => {
  let moduleRef: TestingModule;
  let authService: AuthService;
  let globalConfig: GlobalConfigOptions;
  let response: Response;
  let responseCookie: jest.Mock;

  const accessTokenServiceMock = {
    generateToken: jest.fn(),
    generateCookieOptions: jest.fn(),
  };

  const refreshTokenServiceMock = {
    generateToken: jest.fn(),
    generateCookieOptions: jest.fn(),
    verify: jest.fn(),
  };

  const authorizationServiceMock = {
    hashPassword: jest.fn(),
  };

  const emailServiceMock = {
    sendForgotPasswordOtpMail: jest.fn(),
  };

  const userRepositoryMock = {
    transaction: jest.fn(),
    findOneByEmail: jest.fn(),
    findOneById: jest.fn(),
    create: jest.fn(),
    changePassword: jest.fn(),
  };

  const otpServiceMock = {
    createOtp: jest.fn(),
    verify: jest.fn(),
  };

  const otpRepositoryMock = {
    findOneVerified: jest.fn(),
  };

  const transactionSymbol = Symbol('transaction');

  beforeAll(async () => {
    globalConfig = {
      NODE_ENV: Environment.Test,
      PORT: 3000,
      API_KEY: {
        HEADER_NAME: 'X-Api-Key',
        VALUES: ['test-api-key'],
      },
      AUTHORIZATION: {
        COOKIE_NAME: 'access_cookie',
        REFRESH_COOKIE_NAME: 'refresh_cookie',
      },
      APP_NAME: 'Testing',
      CORRELATION_ID: {
        HEADER_NAME: 'X-Correlation-Id',
      },
      CORS: {
        ENABLED: false,
        ALLOWED_ORIGINS: [],
      },
    } as GlobalConfigOptions;

    const moduleBuilder = createTestingModule()
      .overrideProvider(AccessTokenService)
      .useValue(accessTokenServiceMock)
      .overrideProvider(RefreshTokenService)
      .useValue(refreshTokenServiceMock)
      .overrideProvider(AuthorizationService)
      .useValue(authorizationServiceMock)
      .overrideProvider(EmailService)
      .useValue(emailServiceMock)
      .overrideProvider(UserRepository)
      .useValue(userRepositoryMock)
      .overrideProvider(OtpService)
      .useValue(otpServiceMock)
      .overrideProvider(OtpCodeRepository)
      .useValue(otpRepositoryMock)
      .overrideProvider(GlobalConfigOptions)
      .useValue(globalConfig);

    moduleRef = await moduleBuilder.compile();
    authService = moduleRef.get(AuthService);
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  beforeEach(async () => {
    jest.clearAllMocks();

    userRepositoryMock.transaction.mockImplementation(async (callback) => {
      return await callback(transactionSymbol as never);
    });

    responseCookie = jest.fn();
    response = {
      cookie: responseCookie,
    } as unknown as Response;
  });

  describe('singIn', () => {
    it('generates tokens and sets cookies', async () => {
      const user = {
        id: 'user-id',
        email: 'user@example.com',
        username: 'User Example',
      };
      const accessCookieOptions = { secure: true };
      const refreshCookieOptions = { path: '/refresh-token' };

      accessTokenServiceMock.generateToken.mockReturnValue('access-token');
      refreshTokenServiceMock.generateToken.mockReturnValue('refresh-token');
      accessTokenServiceMock.generateCookieOptions.mockReturnValue(
        accessCookieOptions,
      );
      refreshTokenServiceMock.generateCookieOptions.mockReturnValue(
        refreshCookieOptions,
      );

      const result = await authService.singIn(user, response);

      expect(accessTokenServiceMock.generateToken).toHaveBeenCalledWith({
        sub: user.id,
        email: user.email,
        username: user.username,
      });
      expect(refreshTokenServiceMock.generateToken).toHaveBeenCalledWith({
        sub: user.id,
      });
      expect(responseCookie).toHaveBeenNthCalledWith(
        1,
        globalConfig.AUTHORIZATION.COOKIE_NAME,
        'access-token',
        accessCookieOptions,
      );
      expect(responseCookie).toHaveBeenNthCalledWith(
        2,
        globalConfig.AUTHORIZATION.REFRESH_COOKIE_NAME,
        'refresh-token',
        refreshCookieOptions,
      );
      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });
    });
  });

  describe('signUp', () => {
    const signUpRequest: SignUpRequestDto = {
      email: 'new-user@example.com',
      password: 'SecurePass123',
      firstName: 'New',
      lastName: 'User',
    };

    it('creates a new user when email is available', async () => {
      authorizationServiceMock.hashPassword.mockResolvedValueOnce(
        'hashed-pass',
      );
      userRepositoryMock.findOneByEmail.mockResolvedValueOnce(null);

      await expect(authService.signUp(signUpRequest)).resolves.toBeUndefined();

      expect(userRepositoryMock.transaction).toHaveBeenCalledTimes(1);
      expect(userRepositoryMock.findOneByEmail).toHaveBeenCalledWith(
        signUpRequest.email,
        transactionSymbol,
      );
      expect(userRepositoryMock.create).toHaveBeenCalledWith(
        {
          email: signUpRequest.email,
          passwordHash: 'hashed-pass',
          firstName: signUpRequest.firstName,
          lastName: signUpRequest.lastName,
        },
        transactionSymbol,
      );
    });

    it('throws when user already exists', async () => {
      authorizationServiceMock.hashPassword.mockResolvedValueOnce(
        'hashed-pass',
      );
      userRepositoryMock.findOneByEmail.mockResolvedValueOnce({
        id: 'existing-user-id',
      });

      await expect(authService.signUp(signUpRequest)).rejects.toBeInstanceOf(
        BadRequestException,
      );

      expect(userRepositoryMock.create).not.toHaveBeenCalled();
    });
  });

  describe('refreshToken', () => {
    it('throws UnauthorizedException when token is missing', async () => {
      const request = {} as RefreshTokenRequestDto;

      await expect(
        authService.refreshToken(
          request,
          undefined as unknown as string,
          response,
        ),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(refreshTokenServiceMock.verify).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when verification fails', async () => {
      const request = { refreshToken: 'invalid-token' };
      refreshTokenServiceMock.verify.mockResolvedValueOnce(undefined as never);

      await expect(
        authService.refreshToken(
          request as RefreshTokenRequestDto,
          undefined as unknown as string,
          response,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('throws UnauthorizedException when user is not found', async () => {
      const request = { refreshToken: 'valid-token' };
      refreshTokenServiceMock.verify.mockResolvedValueOnce({ sub: 'user-id' });
      userRepositoryMock.findOneById.mockResolvedValueOnce(null);

      await expect(
        authService.refreshToken(
          request as RefreshTokenRequestDto,
          undefined as unknown as string,
          response,
        ),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('returns new tokens and sets cookies when refresh succeeds', async () => {
      const request = { refreshToken: 'valid-token' };
      const user = {
        id: 'user-id',
        email: 'user@example.com',
        firstName: 'User',
        lastName: 'Example',
      };
      const accessCookieOptions = { secure: true };
      const refreshCookieOptions = { path: '/refresh-token' };

      refreshTokenServiceMock.verify.mockResolvedValueOnce({ sub: user.id });
      userRepositoryMock.findOneById.mockResolvedValueOnce(user);
      accessTokenServiceMock.generateToken.mockReturnValueOnce(
        'new-access-token',
      );
      refreshTokenServiceMock.generateToken.mockReturnValueOnce(
        'new-refresh-token',
      );
      accessTokenServiceMock.generateCookieOptions.mockReturnValueOnce(
        accessCookieOptions,
      );
      refreshTokenServiceMock.generateCookieOptions.mockReturnValueOnce(
        refreshCookieOptions,
      );

      const result = await authService.refreshToken(
        request as RefreshTokenRequestDto,
        undefined as unknown as string,
        response,
      );

      expect(accessTokenServiceMock.generateToken).toHaveBeenCalledWith({
        sub: user.id,
        email: user.email,
        username: `${user.firstName} ${user.lastName}`,
      });
      expect(refreshTokenServiceMock.generateToken).toHaveBeenCalledWith({
        sub: user.id,
      });
      expect(responseCookie).toHaveBeenNthCalledWith(
        1,
        globalConfig.AUTHORIZATION.REFRESH_COOKIE_NAME,
        'new-access-token',
        accessCookieOptions,
      );
      expect(responseCookie).toHaveBeenNthCalledWith(
        2,
        globalConfig.AUTHORIZATION.REFRESH_COOKIE_NAME,
        'new-refresh-token',
        refreshCookieOptions,
      );
      expect(result).toEqual({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      });
    });
  });

  describe('signOut', () => {
    it('clears authentication cookies', () => {
      const accessCookieOptions = { secure: true };
      const refreshCookieOptions = { path: '/refresh-token' };

      accessTokenServiceMock.generateCookieOptions.mockReturnValueOnce(
        accessCookieOptions,
      );
      refreshTokenServiceMock.generateCookieOptions.mockReturnValueOnce(
        refreshCookieOptions,
      );

      authService.signOut(response);

      const firstCookieOptions = responseCookie.mock.calls[0][2];
      const secondCookieOptions = responseCookie.mock.calls[1][2];

      expect(responseCookie).toHaveBeenNthCalledWith(
        1,
        globalConfig.AUTHORIZATION.COOKIE_NAME,
        '',
        expect.any(Object),
      );
      expect(firstCookieOptions).toMatchObject({
        ...accessCookieOptions,
        expires: new Date(0),
      });
      expect(responseCookie).toHaveBeenNthCalledWith(
        2,
        globalConfig.AUTHORIZATION.REFRESH_COOKIE_NAME,
        '',
        expect.any(Object),
      );
      expect(secondCookieOptions).toMatchObject({
        ...refreshCookieOptions,
        expires: new Date(0),
      });
    });
  });

  describe('sendOtp', () => {
    it('returns immediately when user does not exist', async () => {
      const request = { email: 'missing@example.com' } as SendOtpRequestDto;
      userRepositoryMock.findOneByEmail.mockResolvedValueOnce(null);

      await expect(authService.sendOtp(request)).resolves.toBeUndefined();

      expect(otpServiceMock.createOtp).not.toHaveBeenCalled();
      expect(emailServiceMock.sendForgotPasswordOtpMail).not.toHaveBeenCalled();
    });

    it('creates OTP and sends email when user exists', async () => {
      const request = { email: 'user@example.com' } as SendOtpRequestDto;
      const user = { id: 'user-id', email: request.email };

      userRepositoryMock.findOneByEmail.mockResolvedValueOnce(user);
      otpServiceMock.createOtp.mockResolvedValueOnce({ otp: '123456' });

      await authService.sendOtp(request);

      expect(otpServiceMock.createOtp).toHaveBeenCalledWith(user.id);
      expect(emailServiceMock.sendForgotPasswordOtpMail).toHaveBeenCalledWith(
        user.email,
        '123456',
      );
    });

    it('logs an error when email delivery fails', async () => {
      const request = { email: 'user@example.com' } as SendOtpRequestDto;
      const user = { id: 'user-id', email: request.email };
      const failure = new Error('email failed');

      userRepositoryMock.findOneByEmail.mockResolvedValueOnce(user);
      otpServiceMock.createOtp.mockResolvedValueOnce({ otp: '123456' });
      emailServiceMock.sendForgotPasswordOtpMail.mockRejectedValueOnce(failure);
      const loggerErrorSpy = jest.spyOn(LoggerService.prototype, 'error');

      await authService.sendOtp(request);

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        'Error sending password recovery email',
        failure,
        {
          userId: user.id,
        },
      );
    });
  });

  describe('verifyOtp', () => {
    it('throws UnauthorizedException when user is not found', async () => {
      const request = {
        email: 'missing@example.com',
        otp: '123456',
      } as VerifyOtpRequestDto;
      userRepositoryMock.findOneByEmail.mockResolvedValueOnce(null);

      await expect(authService.verifyOtp(request)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );

      expect(otpServiceMock.verify).not.toHaveBeenCalled();
    });

    it('verifies OTP when user exists', async () => {
      const request = {
        email: 'user@example.com',
        otp: '123456',
      } as VerifyOtpRequestDto;
      const user = { id: 'user-id', email: request.email };

      userRepositoryMock.findOneByEmail.mockResolvedValueOnce(user);

      await expect(authService.verifyOtp(request)).resolves.toBeUndefined();

      expect(otpServiceMock.verify).toHaveBeenCalledWith({
        code: request.otp,
        userId: user.id,
      });
    });
  });

  describe('resetPassword', () => {
    it('throws UnprocessableEntityException when passwords do not match', async () => {
      const request = {
        email: 'user@example.com',
        password: 'password',
        confirmPassword: 'mismatch',
        otp: '123456',
      } as ResetPasswordRequestDto;

      await expect(authService.resetPassword(request)).rejects.toBeInstanceOf(
        UnprocessableEntityException,
      );

      expect(authorizationServiceMock.hashPassword).not.toHaveBeenCalled();
    });

    it('throws UnauthorizedException when user is not found', async () => {
      const request = {
        email: 'user@example.com',
        password: 'password',
        confirmPassword: 'password',
        otp: '123456',
      } as ResetPasswordRequestDto;

      authorizationServiceMock.hashPassword.mockResolvedValueOnce(
        'hashed-pass',
      );
      userRepositoryMock.findOneByEmail.mockResolvedValueOnce(null);

      await expect(authService.resetPassword(request)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );

      expect(otpRepositoryMock.findOneVerified).not.toHaveBeenCalled();
    });

    it('throws UnauthorizedException when OTP is not found', async () => {
      const request = {
        email: 'user@example.com',
        password: 'password',
        confirmPassword: 'password',
        otp: '123456',
      } as ResetPasswordRequestDto;

      authorizationServiceMock.hashPassword.mockResolvedValueOnce(
        'hashed-pass',
      );
      userRepositoryMock.findOneByEmail.mockResolvedValueOnce({
        id: 'user-id',
        email: request.email,
      });
      otpRepositoryMock.findOneVerified.mockResolvedValueOnce(null);

      await expect(authService.resetPassword(request)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );

      expect(userRepositoryMock.changePassword).not.toHaveBeenCalled();
    });

    it('changes the password when OTP is valid', async () => {
      const request = {
        email: 'user@example.com',
        password: 'password',
        confirmPassword: 'password',
        otp: '123456',
      } as ResetPasswordRequestDto;
      const user = {
        id: 'user-id',
        email: request.email,
      };

      authorizationServiceMock.hashPassword.mockResolvedValueOnce(
        'hashed-pass',
      );
      userRepositoryMock.findOneByEmail.mockResolvedValueOnce(user);
      otpRepositoryMock.findOneVerified.mockResolvedValueOnce({ id: 'otp-id' });

      await expect(authService.resetPassword(request)).resolves.toBeUndefined();

      expect(otpRepositoryMock.findOneVerified).toHaveBeenCalledWith(
        {
          code: request.otp,
          userId: user.id,
        },
        transactionSymbol,
      );
      expect(userRepositoryMock.changePassword).toHaveBeenCalledWith(
        user.id,
        'hashed-pass',
        transactionSymbol,
      );
    });
  });
});
