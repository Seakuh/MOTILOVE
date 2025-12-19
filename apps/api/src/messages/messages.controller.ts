import { Controller, Post, Get, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { DevicesService } from '../devices/devices.service';
import { PushService } from '../push/push.service';
import { UsersService } from '../users/users.service';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MessageCategory } from '../common/constants/categories';

@ApiTags('messages')
@Controller('messages')
export class MessagesController {
  constructor(
    private messagesService: MessagesService,
    private devicesService: DevicesService,
    private pushService: PushService,
    private usersService: UsersService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send a message (returns XP + streak info)' })
  async sendMessage(@Request() req, @Body() dto: SendMessageDto) {
    const result = await this.messagesService.sendMessage(req.user.userId, dto);

    // Send push notification to recipient
    const tokens = await this.devicesService.getTokensByUserId(dto.toUserId);
    const sender = await this.usersService.findById(req.user.userId);

    if (tokens.length > 0 && sender) {
      await this.pushService.sendMessageNotification(tokens, result.message, sender);
    }

    return {
      messageId: result.message._id,
      xpAwarded: result.xpAwarded,
      newTotalXp: result.newTotalXp,
      streakCount: result.streakCount,
      streakMilestone: result.streakMilestone,
    };
  }

  @Get('inbox')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get inbox messages (optionally filter by category)' })
  @ApiQuery({ name: 'category', required: false, enum: MessageCategory })
  async getInbox(@Request() req, @Query('category') category?: MessageCategory) {
    const messages = await this.messagesService.getInbox(req.user.userId, category);
    return messages;
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get message detail' })
  async getMessageById(@Request() req, @Param('id') id: string) {
    const message = await this.messagesService.getMessageById(id, req.user.userId);
    return message;
  }

  @Post(':id/read')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mark message as read' })
  async markAsRead(@Request() req, @Param('id') id: string) {
    const message = await this.messagesService.markAsRead(id, req.user.userId);
    return { readAt: message.readAt };
  }
}
