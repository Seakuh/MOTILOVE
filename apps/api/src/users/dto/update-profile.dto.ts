import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ description: 'Display name', example: 'Happy Person' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  displayName?: string;

  @ApiPropertyOptional({ description: 'Bio', example: 'Spreading positivity!' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  bio?: string;
}
