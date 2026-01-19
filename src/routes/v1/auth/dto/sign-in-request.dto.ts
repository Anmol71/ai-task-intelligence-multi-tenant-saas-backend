import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsStrongPassword } from 'class-validator';

export class SignInRequestDto {
  @ApiProperty({ type: String, example: 'johndoe@mail.com', required: true })
  @IsEmail()
  username: string;

  @ApiProperty({
    type: String,
    example: '$Abc1234#',
    minLength: 8,
    required: true,
  })
  @IsNotEmpty()
  @IsStrongPassword({
    minLength: 8,
    minNumbers: 1,
    minLowercase: 1,
    minSymbols: 1,
    minUppercase: 1,
  })
  password: string;
}
