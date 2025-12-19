import { Injectable, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService,
  ) {}

  async createAnonymousUser(): Promise<{ user: User; token: string }> {
    const user = new this.userModel({
      randomOptIn: false,
      xpTotal: 0,
      streakCount: 0,
    });

    await user.save();

    const token = this.jwtService.sign({ sub: user._id.toString() });

    return { user, token };
  }

  async claimUsername(userId: string, username: string): Promise<User> {
    const normalized = username.toLowerCase();

    // Check if username is already taken
    const existing = await this.userModel.findOne({ usernameNormalized: normalized });
    if (existing) {
      throw new ConflictException('Username already taken');
    }

    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.username = username;
    user.usernameNormalized = normalized;
    await user.save();

    return user;
  }

  async validateUser(userId: string): Promise<User | null> {
    return this.userModel.findById(userId);
  }
}
