import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { Message as FCMMessage } from 'firebase-admin/messaging';
import { getCategoryConfig } from '../common/constants/categories';
import { Message } from '../messages/schemas/message.schema';
import { User } from '../users/schemas/user.schema';

@Injectable()
export class PushService implements OnModuleInit {
  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    const serviceAccountPath = this.configService.get<string>('FCM_SERVICE_ACCOUNT_PATH');

    if (!serviceAccountPath) {
      console.warn('⚠️  FCM_SERVICE_ACCOUNT_PATH not set. Push notifications disabled.');
      return;
    }

    try {
      const serviceAccount = require(`../../${serviceAccountPath}`);

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });

      console.log('✅ Firebase Admin initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize Firebase Admin:', error.message);
    }
  }

  async sendMessageNotification(
    tokens: string[],
    message: Message,
    sender: User,
  ): Promise<void> {
    if (!admin.apps.length) {
      console.warn('Firebase Admin not initialized. Skipping push notification.');
      return;
    }

    if (!tokens || tokens.length === 0) {
      console.log('No FCM tokens for recipient. Skipping push notification.');
      return;
    }

    const categoryConfig = getCategoryConfig(message.category);
    const messageText = message.text.length > 50 ? `${message.text.substring(0, 50)}...` : message.text;

    // Send to multiple tokens
    const promises = tokens.map(async (token) => {
      try {
        const fcmMessage: FCMMessage = {
          token,
          notification: {
            title: `${categoryConfig.emoji} @${sender.username || 'Someone'} sent you ${categoryConfig.label.toLowerCase()}`,
            body: messageText,
          },
          data: {
            messageId: message._id.toString(),
            fromUserId: message.fromUserId.toString(),
            category: message.category,
            type: 'new_message',
          },
          apns: {
            payload: {
              aps: {
                sound: 'default',
                badge: 1,
              },
            },
          },
          android: {
            notification: {
              sound: 'default',
              channelId: 'messages',
            },
          },
        };

        await admin.messaging().send(fcmMessage);
        console.log(`✅ Push sent to token: ${token.substring(0, 20)}...`);
      } catch (error) {
        console.error(`❌ Failed to send push to token ${token.substring(0, 20)}...:`, error.message);

        // Check if token is invalid and should be removed
        if (
          error.code === 'messaging/invalid-registration-token' ||
          error.code === 'messaging/registration-token-not-registered'
        ) {
          console.log(`Token invalid, should be removed: ${token.substring(0, 20)}...`);
          // Note: Token cleanup would be handled by DevicesService
        }
      }
    });

    await Promise.allSettled(promises);
  }
}
