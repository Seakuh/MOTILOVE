import { IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateRandomOptDto {
  @ApiProperty({ description: 'Opt in to random message pool', example: true })
  @IsBoolean()
  optIn: boolean;
}
