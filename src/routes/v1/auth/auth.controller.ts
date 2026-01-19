import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';

import { LocalAuthGuard } from '@/services/authorization/guards/local-auth.guard';
import { AuthService } from './auth.service';
import { RefreshTokenRequestDto } from './dto/refresh-token-request.dto';
import { RefreshTokenResponseDto } from './dto/refresh-token-response.dto';
import { ResetPasswordRequestDto } from './dto/reset-password-request.dto';
import { SendOtpRequestDto } from './dto/send-otp-request.dto';
import { SignInRequestDto } from './dto/sign-in-request.dto';
import { SignInResponseDto } from './dto/sign-in-response.dto';
import { SignUpRequestDto } from './dto/sign-up-request.dto';
import { VerifyOtpRequestDto } from './dto/verify-otp-request.dto';
import { UserInformation } from '@/services/authorization/types/user-information.type';
import { RequestUser } from '@/decorators/request.user.decorator';
import { Response } from 'express';
import { Cookies } from '@/decorators/cookies.decorator';
import { GlobalConfigOptions } from '@/config/global.config';

@ApiTags('Auth')
@Controller({
  path: 'auth',
  version: '1',
})
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly globalConfig: GlobalConfigOptions,
  ) {}

  @ApiOperation({
    summary: 'Sign In',
    description: 'Sign in to your account',
  })
  @ApiOkResponse({
    description: 'Successfully signed in',
    type: SignInResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('sign-in')
  signIn(
    @RequestUser() user: UserInformation,
    @Res({ passthrough: true }) response: Response,
    @Body() _body: SignInRequestDto,
  ): Promise<SignInResponseDto> {
    return this.authService.singIn(user, response);
  }

  @ApiOperation({
    summary: 'Sign Up',
    description: 'Sign Up using your information',
  })
  @ApiCreatedResponse({ description: 'Successfully signed up' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @Post('sign-up')
  signUp(@Body() body: SignUpRequestDto): Promise<void> {
    return this.authService.signUp(body);
  }

  @ApiOperation({
    summary: 'Refresh Access Token',
    description: 'Refresh Access Token using Refresh Token',
  })
  @ApiOkResponse({
    description: 'Successfully access token refreshed',
    type: RefreshTokenResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @HttpCode(HttpStatus.OK)
  @Post('refresh-token')
  refreshToken(
    @Body() body: RefreshTokenRequestDto,
    @Res({ passthrough: true }) response: Response,
    @Cookies() cookies: Record<string, string>,
  ): Promise<RefreshTokenResponseDto> {
    const authorizationCookie =
      cookies[this.globalConfig.AUTHORIZATION.COOKIE_NAME];
    return this.authService.refreshToken(body, authorizationCookie, response);
  }

  @ApiOperation({
    summary: 'Sign Out',
    description: 'Sign up from the platform',
  })
  @ApiNoContentResponse({ description: 'Successfully signed out' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('sign-out')
  signOut(@Res({ passthrough: true }) response: Response) {
    return this.authService.signOut(response);
  }

  @ApiOperation({
    summary: 'Send OTP',
    description: 'send OTP to change password',
  })
  @ApiAcceptedResponse({
    description:
      'If your email is registered, you will receive an OTP shortly.',
  })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @HttpCode(HttpStatus.ACCEPTED)
  @Post('send-otp')
  sendOtp(@Body() body: SendOtpRequestDto) {
    this.authService.sendOtp(body);
  }

  @ApiOperation({
    summary: 'Verify OTP',
    description: 'Verify OTP to change password',
  })
  @ApiOkResponse({
    description: 'OTP verified successfully',
  })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @ApiUnauthorizedResponse({ description: 'Invalid OTP or email.' })
  @HttpCode(HttpStatus.OK)
  @Post('verify-otp')
  async verifyOtp(@Body() body: VerifyOtpRequestDto) {
    await this.authService.verifyOtp(body);
  }

  @ApiOperation({
    summary: 'Reset Password',
    description: 'Reset your password',
  })
  @ApiOkResponse({
    description: 'Password changed successfully',
  })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiUnprocessableEntityResponse({
    description: 'Password and confirm password do not match',
  })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @ApiUnauthorizedResponse({ description: 'Invalid OTP or email.' })
  @HttpCode(HttpStatus.OK)
  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordRequestDto) {
    await this.authService.resetPassword(body);
  }
}
