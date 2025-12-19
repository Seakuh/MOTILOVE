import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ unique: true, sparse: true })
  username?: string;

  @Prop()
  usernameNormalized?: string;

  @Prop()
  displayName?: string;

  @Prop()
  bio?: string;

  @Prop()
  avatarUrl?: string;

  @Prop()
  statusText?: string;

  @Prop()
  statusUpdatedAt?: Date;

  @Prop({ default: false })
  randomOptIn: boolean;

  @Prop({ default: 0 })
  xpTotal: number;

  @Prop({ default: 0 })
  streakCount: number;

  @Prop()
  lastStreakDate?: string; // YYYY-MM-DD UTC

  @Prop()
  phoneHash?: string;

  createdAt: Date;
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Indexes
UserSchema.index({ usernameNormalized: 1 });
UserSchema.index({ randomOptIn: 1 });
UserSchema.index({ phoneHash: 1 }, { sparse: true });
