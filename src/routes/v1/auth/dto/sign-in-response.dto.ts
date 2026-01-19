import { ApiProperty } from '@nestjs/swagger';

export class SignInResponseDto {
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
