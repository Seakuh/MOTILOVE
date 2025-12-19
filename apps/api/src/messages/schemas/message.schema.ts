import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { MessageCategory } from '../../common/constants/categories';

@Schema({ timestamps: true })
export class Message extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  fromUserId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  toUserId: Types.ObjectId;

  @Prop({ required: true, maxlength: 500 })
  text: string;

  @Prop({
    required: true,
    enum: Object.values(MessageCategory),
  })
  category: MessageCategory;

  @Prop()
  readAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);

// Indexes for efficient queries
MessageSchema.index({ toUserId: 1, createdAt: -1 });
MessageSchema.index({ fromUserId: 1, createdAt: -1 });
MessageSchema.index({ toUserId: 1, category: 1, createdAt: -1 });
