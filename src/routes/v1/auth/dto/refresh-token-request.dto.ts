import { ApiProperty } from '@nestjs/swagger';
import { IsJWT, IsOptional } from 'class-validator';

export class RefreshTokenRequestDto {
  @ApiProperty({
    type: String,
    example: 'xxxx.xxxx.xxxx',
    required: false,
  })
  @IsJWT()
  @IsOptional()
  refreshToken?: string;
}
