class StreakTier {
  final int day;
  final String emoji;
  final String label;
  final bool isMilestone;

  const StreakTier({
    required this.day,
    required this.emoji,
    required this.label,
    required this.isMilestone,
  });
}

const List<StreakTier> streakTiers = [
  StreakTier(day: 1, emoji: '🌱', label: 'First spark', isMilestone: false),
  StreakTier(day: 2, emoji: '🔥', label: 'Warm-up', isMilestone: false),
  StreakTier(day: 3, emoji: '🔥✨', label: 'Getting consistent', isMilestone: false),
  StreakTier(day: 4, emoji: '🔥🔥', label: 'On a roll', isMilestone: false),
  StreakTier(day: 5, emoji: '🌟🔥', label: 'Bright streak', isMilestone: false),
  StreakTier(day: 6, emoji: '🚀🔥', label: 'Boost mode', isMilestone: false),
  StreakTier(day: 7, emoji: '🏆🔥', label: 'Weekly champion', isMilestone: true),
  StreakTier(day: 10, emoji: '💎🔥', label: 'Diamond streak', isMilestone: false),
  StreakTier(day: 14, emoji: '🦄🔥', label: 'Unicorn consistency', isMilestone: true),
  StreakTier(day: 21, emoji: '🧠💪🔥', label: 'Habit formed', isMilestone: true),
  StreakTier(day: 30, emoji: '👑🔥', label: 'Streak royalty', isMilestone: true),
  StreakTier(day: 50, emoji: '🥇🔥', label: 'Gold standard', isMilestone: true),
  StreakTier(day: 100, emoji: '💯🔥🏆', label: 'Legend', isMilestone: true),
];

StreakTier? getStreakTier(int streakCount) {
  if (streakCount <= 0) return null;

  // Find exact match or closest tier below
  StreakTier? closestTier;
  for (final tier in streakTiers) {
    if (tier.day == streakCount) {
      return tier;
    }
    if (tier.day < streakCount) {
      closestTier = tier;
    }
  }

  // For days beyond defined tiers, return simple fire emoji
  if (streakCount > 100) {
    return StreakTier(
      day: streakCount,
      emoji: '🔥',
      label: '$streakCount-day streak',
      isMilestone: false,
    );
  }

  return closestTier;
}
