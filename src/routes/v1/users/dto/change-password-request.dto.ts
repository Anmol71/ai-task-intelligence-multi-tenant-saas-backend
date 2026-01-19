import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsStrongPassword } from 'class-validator';

export class ChangePasswordRequestDto {
  @ApiProperty({
    type: String,
    example: '$Abc1234#',
    minLength: 8,
    required: true,
  })
  @IsNotEmpty()
  oldPassword: string;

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
  confirmPassword: string;
}
