import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';

import { User } from '@/decorators/user.decorator';
import { JwtAuthGuard } from '@/services/authorization/guards/jwt-auth.guard';
import { LoggerService } from '@/services/logger/logger.service';

import { ChangePasswordRequestDto } from './dto/change-password-request.dto';
import { MeResponseDto } from './dto/me-response.dto';
import { MeUpdateRequestDto } from './dto/me-update-request';
import { UsersService } from './users.service';

@ApiTags('Users')
@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(UsersController.name);
  }

  @ApiOperation({
    summary: "User's Information",
    description: 'Retrieves information of the signed in user.',
  })
  @ApiOkResponse({
    description: "Returns Users' Information",
    type: MeResponseDto,
  })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Get('mock')
  async mockEndpoint(): Promise<MeResponseDto> {
    this.loggerService.error("Getting user's information");
    throw new Error('some error here');
  }

  @ApiOperation({
    summary: "User's Information",
    description: 'Retrieves information of the signed in user.',
  })
  @ApiOkResponse({
    description: "Returns Users' Information",
    type: MeResponseDto,
  })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@User('id') userId: string): Promise<MeResponseDto> {
    this.loggerService.log("Getting user's information");
    return this.usersService.me(userId);
  }

  @ApiOperation({
    summary: "Update User's Information",
    description: 'Update information of the signed in user.',
  })
  @ApiNoContentResponse({
    description: "User's information updated successfully",
  })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch('me')
  async update(
    @User('id') userId: string,
    @Body() body: MeUpdateRequestDto,
  ): Promise<void> {
    await this.usersService.update(userId, body);
  }

  @ApiOperation({
    summary: "Update User's Information",
    description: 'Update information of the signed in user.',
  })
  @ApiNoContentResponse({
    description: "User's information updated successfully",
  })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiInternalServerErrorResponse({ description: 'Something went wrong' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiUnprocessableEntityResponse({
    description: 'Password and confirm password do not match',
  })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put('me/change-password')
  async changePassword(
    @User('id') userId: string,
    @Body() body: ChangePasswordRequestDto,
  ): Promise<void> {
    await this.usersService.changePassword(userId, body);
  }
}
