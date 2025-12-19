import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { MessagesService } from './messages.service';
import { Message } from './schemas/message.schema';
import { User } from '../users/schemas/user.schema';

describe('MessagesService - XP & Streak Logic', () => {
  let service: MessagesService;
  let mockUserModel: any;
  let mockMessageModel: any;

  beforeEach(async () => {
    mockUserModel = {
      findById: jest.fn(),
    };

    mockMessageModel = {
      findById: jest.fn(),
      find: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MessagesService,
        {
          provide: getModelToken(Message.name),
          useValue: mockMessageModel,
        },
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    service = module.get<MessagesService>(MessagesService);
  });

  describe('Streak Calculation', () => {
    it('should start streak at 1 on first message', async () => {
      const user = {
        _id: 'user1',
        streakCount: 0,
        lastStreakDate: null,
        xpTotal: 0,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      expect(user.streakCount).toBe(1);
      expect(result.streakCount).toBe(1);
      expect(result.xpAwarded).toBe(10); // Base XP only
    });

    it('should not change streak if sending again same day (UTC)', async () => {
      const today = new Date().toISOString().split('T')[0];
      const user = {
        _id: 'user1',
        streakCount: 5,
        lastStreakDate: today,
        xpTotal: 100,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      expect(user.streakCount).toBe(5); // No change
      expect(result.streakCount).toBe(5);
    });

    it('should increment streak if last send was yesterday', async () => {
      const yesterday = new Date();
      yesterday.setUTCDate(yesterday.getUTCDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const user = {
        _id: 'user1',
        streakCount: 5,
        lastStreakDate: yesterdayStr,
        xpTotal: 100,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      expect(user.streakCount).toBe(6); // Incremented
      expect(result.streakCount).toBe(6);
    });

    it('should reset streak to 1 if last send was more than 1 day ago', async () => {
      const threeDaysAgo = new Date();
      threeDaysAgo.setUTCDate(threeDaysAgo.getUTCDate() - 3);
      const threeDaysAgoStr = threeDaysAgo.toISOString().split('T')[0];

      const user = {
        _id: 'user1',
        streakCount: 10,
        lastStreakDate: threeDaysAgoStr,
        xpTotal: 200,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      expect(user.streakCount).toBe(1); // Reset
      expect(result.streakCount).toBe(1);
    });
  });

  describe('XP Calculation', () => {
    it('should award base XP (10) for first message', async () => {
      const user = {
        _id: 'user1',
        streakCount: 0,
        lastStreakDate: null,
        xpTotal: 0,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      expect(result.xpAwarded).toBe(10);
      expect(result.newTotalXp).toBe(10);
    });

    it('should award base XP + streak bonus for 2-day streak', async () => {
      const yesterday = new Date();
      yesterday.setUTCDate(yesterday.getUTCDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const user = {
        _id: 'user1',
        streakCount: 1,
        lastStreakDate: yesterdayStr,
        xpTotal: 10,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      // streakCount becomes 2
      // bonus = min(2, 10) * 2 = 4
      // total = 10 + 4 = 14
      expect(result.xpAwarded).toBe(14);
      expect(result.newTotalXp).toBe(24); // 10 + 14
    });

    it('should cap streak bonus at 10 days', async () => {
      const yesterday = new Date();
      yesterday.setUTCDate(yesterday.getUTCDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const user = {
        _id: 'user1',
        streakCount: 50,
        lastStreakDate: yesterdayStr,
        xpTotal: 1000,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      // streakCount becomes 51
      // bonus = min(51, 10) * 2 = 20
      // total = 10 + 20 = 30
      expect(result.xpAwarded).toBe(30);
    });
  });

  describe('Milestone Detection', () => {
    it('should return milestone for 7-day streak', async () => {
      const yesterday = new Date();
      yesterday.setUTCDate(yesterday.getUTCDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const user = {
        _id: 'user1',
        streakCount: 6,
        lastStreakDate: yesterdayStr,
        xpTotal: 100,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      expect(result.streakCount).toBe(7);
      expect(result.streakMilestone).toBeDefined();
      expect(result.streakMilestone!.day).toBe(7);
      expect(result.streakMilestone!.label).toBe('Weekly champion');
    });

    it('should return null for non-milestone day', async () => {
      const yesterday = new Date();
      yesterday.setUTCDate(yesterday.getUTCDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const user = {
        _id: 'user1',
        streakCount: 4,
        lastStreakDate: yesterdayStr,
        xpTotal: 100,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      expect(result.streakCount).toBe(5);
      expect(result.streakMilestone).toBeNull();
    });

    it('should return milestone for 100-day streak', async () => {
      const yesterday = new Date();
      yesterday.setUTCDate(yesterday.getUTCDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const user = {
        _id: 'user1',
        streakCount: 99,
        lastStreakDate: yesterdayStr,
        xpTotal: 2000,
        save: jest.fn(),
      };

      // @ts-ignore
      const result = await service['updateXpAndStreak'](user);

      expect(result.streakCount).toBe(100);
      expect(result.streakMilestone).toBeDefined();
      expect(result.streakMilestone!.day).toBe(100);
      expect(result.streakMilestone!.label).toBe('Legend');
    });
  });
});
