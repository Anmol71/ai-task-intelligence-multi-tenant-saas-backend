import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class SendOtpRequestDto {
  @ApiProperty({ type: String, example: 'johndoe@mail.com', required: true })
  @IsEmail()
  email: string;
}
