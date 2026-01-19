import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenResponseDto {
  @ApiProperty({
    type: String,
    example: 'xxxx.xxxx.xxxx',
  })
  accessToken: string;

  @ApiProperty({
    type: String,
    example: 'xxxx.xxxx.xxxx',
  })
  refreshToken: string;
}
