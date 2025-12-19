import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ImageService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly baseUrl: string;

  constructor(private configService: ConfigService) {
    const accessKey = this.configService.get<string>('HETZNER_ACCESS_KEY');
    const secretKey = this.configService.get<string>('HETZNER_SECRET_KEY');
    this.bucketName = this.configService.get<string>('HETZNER_BUCKET_NAME') || 'motilove-images';
    const endpoint = this.configService.get<string>('HETZNER_ENDPOINT') || 'https://hel1.your-objectstorage.com';
    const region = this.configService.get<string>('HETZNER_REGION') || 'eu-central-1';

    if (!accessKey || !secretKey) {
      throw new Error('Missing Hetzner credentials in environment variables');
    }

    this.s3Client = new S3Client({
      region,
      endpoint,
      credentials: {
        accessKeyId: accessKey,
        secretAccessKey: secretKey,
      },
      forcePathStyle: true,
    });

    this.baseUrl = `${endpoint}/${this.bucketName}`;
  }

  async uploadAvatar(file: Express.Multer.File): Promise<string> {
    try {
      const fileExtension = file.originalname.split('.').pop() || 'jpg';
      const fileName = `${uuidv4()}.${fileExtension}`;
      const key = `avatars/${fileName}`;

      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read',
      });

      await this.s3Client.send(command);

      return `${this.baseUrl}/${key}`;
    } catch (error) {
      console.error('Failed to upload avatar:', error);
      throw new InternalServerErrorException(`Failed to upload image: ${error.message}`);
    }
  }
}
