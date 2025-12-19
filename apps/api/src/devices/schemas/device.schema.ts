import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Device extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  fcmToken: string;

  @Prop({ required: true, enum: ['ios', 'android'] })
  platform: string;

  updatedAt: Date;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);

// Indexes
DeviceSchema.index({ userId: 1 });
DeviceSchema.index({ fcmToken: 1 }, { unique: true });
