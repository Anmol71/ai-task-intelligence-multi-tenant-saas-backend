import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class MeUpdateRequestDto {
  @ApiProperty({ type: String, example: 'johndoe@mail.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    type: String,
    example: 'John',
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  firstName?: string;

  @ApiProperty({
    type: String,
    example: 'Doe',
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  lastName?: string;
}
