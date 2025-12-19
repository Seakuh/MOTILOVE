import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateRandomOptDto } from './dto/update-random-opt.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id);
  }

  async findByUsername(username: string): Promise<User | null> {
    const normalized = username.toLowerCase();
    return this.userModel.findOne({ usernameNormalized: normalized });
  }

  async searchByUsername(query: string): Promise<User[]> {
    const normalized = query.toLowerCase();
    return this.userModel
      .find({
        usernameNormalized: { $regex: normalized, $options: 'i' },
      })
      .limit(20)
      .select('_id username displayName avatarUrl statusText');
  }

  async getRandomUser(excludeUserId: string): Promise<User | null> {
    const users = await this.userModel
      .find({
        randomOptIn: true,
        _id: { $ne: excludeUserId },
      })
      .select('_id username displayName avatarUrl statusText');

    if (users.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * users.length);
    return users[randomIndex];
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<User> {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    if (dto.displayName !== undefined) user.displayName = dto.displayName;
    if (dto.bio !== undefined) user.bio = dto.bio;

    await user.save();
    return user;
  }

  async updateStatus(userId: string, dto: UpdateStatusDto): Promise<User> {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    user.statusText = dto.statusText;
    user.statusUpdatedAt = new Date();

    await user.save();
    return user;
  }

  async updateRandomOpt(userId: string, dto: UpdateRandomOptDto): Promise<User> {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    user.randomOptIn = dto.optIn;

    await user.save();
    return user;
  }

  async updateAvatar(userId: string, avatarUrl: string): Promise<User> {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    user.avatarUrl = avatarUrl;

    await user.save();
    return user;
  }
}
