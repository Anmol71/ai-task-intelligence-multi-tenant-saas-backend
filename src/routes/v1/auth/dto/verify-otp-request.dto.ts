import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class VerifyOtpRequestDto {
  @ApiProperty({ type: String, example: 'johndoe@mail.com', required: true })
  @IsEmail()
  email: string;

  @ApiProperty({ type: String, example: '123456', required: true })
  @IsString()
  @MinLength(6)
  @MaxLength(6)
  otp: string;
}
