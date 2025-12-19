export enum MessageCategory {
  MOTIVATION = 'motivation',
  LOVE = 'love',
  GRATITUDE = 'gratitude',
  ENCOURAGEMENT = 'encouragement',
  PRIDE = 'pride',
  SUPPORT = 'support',
  GOODLUCK = 'goodluck',
  HEALING = 'healing',
  FRIENDSHIP = 'friendship',
  JOY = 'joy',
}

export interface CategoryConfig {
  key: MessageCategory;
  emoji: string;
  label: string;
  color: string;
}

export const CATEGORY_CONFIGS: Record<MessageCategory, CategoryConfig> = {
  [MessageCategory.MOTIVATION]: {
    key: MessageCategory.MOTIVATION,
    emoji: '🚀',
    label: 'Motivation',
    color: '#3B82F6',
  },
  [MessageCategory.LOVE]: {
    key: MessageCategory.LOVE,
    emoji: '💛',
    label: 'Love',
    color: '#F59E0B',
  },
  [MessageCategory.GRATITUDE]: {
    key: MessageCategory.GRATITUDE,
    emoji: '🙏',
    label: 'Gratitude',
    color: '#22C55E',
  },
  [MessageCategory.ENCOURAGEMENT]: {
    key: MessageCategory.ENCOURAGEMENT,
    emoji: '🌈',
    label: 'Encouragement',
    color: '#A855F7',
  },
  [MessageCategory.PRIDE]: {
    key: MessageCategory.PRIDE,
    emoji: '🏆',
    label: 'Pride',
    color: '#F97316',
  },
  [MessageCategory.SUPPORT]: {
    key: MessageCategory.SUPPORT,
    emoji: '🫶',
    label: 'Support',
    color: '#14B8A6',
  },
  [MessageCategory.GOODLUCK]: {
    key: MessageCategory.GOODLUCK,
    emoji: '🍀',
    label: 'Good Luck',
    color: '#10B981',
  },
  [MessageCategory.HEALING]: {
    key: MessageCategory.HEALING,
    emoji: '🌷',
    label: 'Healing',
    color: '#EC4899',
  },
  [MessageCategory.FRIENDSHIP]: {
    key: MessageCategory.FRIENDSHIP,
    emoji: '🤝',
    label: 'Friendship',
    color: '#6366F1',
  },
  [MessageCategory.JOY]: {
    key: MessageCategory.JOY,
    emoji: '😄',
    label: 'Joy',
    color: '#FB7185',
  },
};

export const getCategoryConfig = (category: MessageCategory): CategoryConfig => {
  return CATEGORY_CONFIGS[category];
};
