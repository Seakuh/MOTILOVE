import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStatusDto {
  @ApiProperty({ description: 'Status text', example: 'Feeling grateful today!' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  statusText: string;
}
