import { IsEnum, IsMongoId, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MessageCategory } from '../../common/constants/categories';

export class SendMessageDto {
  @ApiProperty({ description: 'Recipient user ID', example: '507f1f77bcf86cd799439011' })
  @IsNotEmpty()
  @IsMongoId()
  toUserId: string;

  @ApiProperty({ description: 'Message text', example: 'You got this!' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  text: string;

  @ApiProperty({
    description: 'Message category',
    enum: MessageCategory,
    example: MessageCategory.MOTIVATION,
  })
  @IsNotEmpty()
  @IsEnum(MessageCategory)
  category: MessageCategory;
}
