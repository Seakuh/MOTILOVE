export interface StreakTier {
  day: number;
  emoji: string;
  label: string;
  isMilestone: boolean;
}

export const STREAK_TIERS: StreakTier[] = [
  { day: 1, emoji: '🌱', label: 'First spark', isMilestone: false },
  { day: 2, emoji: '🔥', label: 'Warm-up', isMilestone: false },
  { day: 3, emoji: '🔥✨', label: 'Getting consistent', isMilestone: false },
  { day: 4, emoji: '🔥🔥', label: 'On a roll', isMilestone: false },
  { day: 5, emoji: '🌟🔥', label: 'Bright streak', isMilestone: false },
  { day: 6, emoji: '🚀🔥', label: 'Boost mode', isMilestone: false },
  { day: 7, emoji: '🏆🔥', label: 'Weekly champion', isMilestone: true },
  { day: 10, emoji: '💎🔥', label: 'Diamond streak', isMilestone: false },
  { day: 14, emoji: '🦄🔥', label: 'Unicorn consistency', isMilestone: true },
  { day: 21, emoji: '🧠💪🔥', label: 'Habit formed', isMilestone: true },
  { day: 30, emoji: '👑🔥', label: 'Streak royalty', isMilestone: true },
  { day: 50, emoji: '🥇🔥', label: 'Gold standard', isMilestone: true },
  { day: 100, emoji: '💯🔥🏆', label: 'Legend', isMilestone: true },
];

export const getStreakTier = (streakCount: number): StreakTier | null => {
  if (streakCount <= 0) return null;

  // Find exact match or closest tier below
  let closestTier: StreakTier | null = null;
  for (const tier of STREAK_TIERS) {
    if (tier.day === streakCount) {
      return tier;
    }
    if (tier.day < streakCount) {
      closestTier = tier;
    }
  }

  // For days beyond defined tiers, return simple fire emoji
  if (streakCount > 100) {
    return {
      day: streakCount,
      emoji: '🔥',
      label: `${streakCount}-day streak`,
      isMilestone: false,
    };
  }

  return closestTier;
};

export const getMilestone = (streakCount: number): StreakTier | null => {
  const tier = STREAK_TIERS.find((t) => t.day === streakCount && t.isMilestone);
  return tier || null;
};

export const MILESTONES = STREAK_TIERS.filter((t) => t.isMilestone).map((t) => t.day);

export const isMilestone = (day: number): boolean => {
  return MILESTONES.includes(day);
};
