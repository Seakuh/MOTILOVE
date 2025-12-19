import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Device } from './schemas/device.schema';
import { RegisterDeviceDto } from './dto/register-device.dto';

@Injectable()
export class DevicesService {
  constructor(@InjectModel(Device.name) private deviceModel: Model<Device>) {}

  async registerDevice(userId: string, dto: RegisterDeviceDto): Promise<Device> {
    // Check if token already exists
    let device = await this.deviceModel.findOne({ fcmToken: dto.fcmToken });

    if (device) {
      // Update existing device
      device.userId = new Types.ObjectId(userId);
      device.platform = dto.platform;
      device.updatedAt = new Date();
      await device.save();
      console.log(`✅ Device token updated for user: ${userId}`);
    } else {
      // Create new device
      device = new this.deviceModel({
        userId: new Types.ObjectId(userId),
        fcmToken: dto.fcmToken,
        platform: dto.platform,
      });
      await device.save();
      console.log(`✅ Device token registered for user: ${userId}`);
    }

    return device;
  }

  async getDevicesByUserId(userId: string): Promise<Device[]> {
    return this.deviceModel.find({ userId: new Types.ObjectId(userId) });
  }

  async getTokensByUserId(userId: string): Promise<string[]> {
    const devices = await this.getDevicesByUserId(userId);
    return devices.map((d) => d.fcmToken);
  }

  async removeDevice(fcmToken: string): Promise<void> {
    await this.deviceModel.deleteOne({ fcmToken });
  }
}
