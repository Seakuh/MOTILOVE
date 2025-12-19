import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDeviceDto {
  @ApiProperty({ description: 'FCM token', example: 'fcm_token_here' })
  @IsNotEmpty()
  @IsString()
  fcmToken: string;

  @ApiProperty({ description: 'Platform', enum: ['ios', 'android'], example: 'ios' })
  @IsNotEmpty()
  @IsEnum(['ios', 'android'])
  platform: string;
}
