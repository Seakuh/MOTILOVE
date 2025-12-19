import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message } from './schemas/message.schema';
import { User } from '../users/schemas/user.schema';
import { SendMessageDto } from './dto/send-message.dto';
import { getMilestone } from '../common/constants/streaks';
import { MessageCategory } from '../common/constants/categories';

export interface SendMessageResponse {
  message: Message;
  xpAwarded: number;
  newTotalXp: number;
  streakCount: number;
  streakMilestone: {
    day: number;
    emoji: string;
    label: string;
  } | null;
}

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<Message>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async sendMessage(fromUserId: string, dto: SendMessageDto): Promise<SendMessageResponse> {
    // Validate recipient exists
    const recipient = await this.userModel.findById(dto.toUserId);
    if (!recipient) {
      throw new NotFoundException('Recipient not found');
    }

    // Prevent sending to self
    if (fromUserId === dto.toUserId) {
      throw new BadRequestException('Cannot send message to yourself');
    }

    // Create message
    const message = new this.messageModel({
      fromUserId: new Types.ObjectId(fromUserId),
      toUserId: new Types.ObjectId(dto.toUserId),
      text: dto.text,
      category: dto.category,
    });

    await message.save();

    // Update XP and Streak
    const sender = await this.userModel.findById(fromUserId);
    if (!sender) {
      throw new Error('Sender not found');
    }

    const { xpAwarded, newTotalXp, streakCount, streakMilestone } = await this.updateXpAndStreak(sender);

    return {
      message,
      xpAwarded,
      newTotalXp,
      streakCount,
      streakMilestone,
    };
  }

  private async updateXpAndStreak(user: User): Promise<{
    xpAwarded: number;
    newTotalXp: number;
    streakCount: number;
    streakMilestone: { day: number; emoji: string; label: string } | null;
  }> {
    const baseXp = 10;
    const today = this.getTodayUTC();

    // Update streak
    let newStreakCount = user.streakCount || 0;
    const lastStreakDate = user.lastStreakDate;

    if (!lastStreakDate || lastStreakDate !== today) {
      const yesterday = this.getYesterdayUTC();

      if (lastStreakDate === yesterday) {
        // Continue streak
        newStreakCount += 1;
      } else if (lastStreakDate === today) {
        // Already sent today, no change
        newStreakCount = user.streakCount || 0;
      } else {
        // Streak broken, reset
        newStreakCount = 1;
      }

      user.lastStreakDate = today;
      user.streakCount = newStreakCount;
    }

    // Calculate XP with streak bonus
    let xpAwarded = baseXp;
    if (newStreakCount >= 2) {
      const streakBonus = Math.min(newStreakCount, 10);
      xpAwarded = baseXp + streakBonus * 2;
    }

    user.xpTotal += xpAwarded;
    await user.save();

    // Check for milestone
    const milestone = getMilestone(newStreakCount);

    return {
      xpAwarded,
      newTotalXp: user.xpTotal,
      streakCount: newStreakCount,
      streakMilestone: milestone
        ? {
            day: milestone.day,
            emoji: milestone.emoji,
            label: milestone.label,
          }
        : null,
    };
  }

  private getTodayUTC(): string {
    const now = new Date();
    return now.toISOString().split('T')[0];
  }

  private getYesterdayUTC(): string {
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    return yesterday.toISOString().split('T')[0];
  }

  async getInbox(userId: string, category?: MessageCategory): Promise<Message[]> {
    const filter: any = { toUserId: new Types.ObjectId(userId) };

    if (category) {
      filter.category = category;
    }

    return this.messageModel
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('fromUserId', 'username displayName avatarUrl')
      .exec();
  }

  async getMessageById(messageId: string, userId: string): Promise<Message> {
    const message = await this.messageModel
      .findById(messageId)
      .populate('fromUserId', 'username displayName avatarUrl')
      .exec();

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    // Verify user is the recipient
    if (message.toUserId.toString() !== userId) {
      throw new BadRequestException('Not authorized to view this message');
    }

    return message;
  }

  async markAsRead(messageId: string, userId: string): Promise<Message> {
    const message = await this.messageModel.findById(messageId);

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.toUserId.toString() !== userId) {
      throw new BadRequestException('Not authorized to mark this message as read');
    }

    message.readAt = new Date();
    await message.save();

    return message;
  }
}
