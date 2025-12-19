import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

enum MessageCategory {
  motivation,
  love,
  gratitude,
  encouragement,
  pride,
  support,
  goodluck,
  healing,
  friendship,
  joy,
}

class CategoryConfig {
  final MessageCategory key;
  final String emoji;
  final String label;
  final Color color;

  const CategoryConfig({
    required this.key,
    required this.emoji,
    required this.label,
    required this.color,
  });
}

const Map<MessageCategory, CategoryConfig> categoryConfigs = {
  MessageCategory.motivation: CategoryConfig(
    key: MessageCategory.motivation,
    emoji: '🚀',
    label: 'Motivation',
    color: AppColors.motivation,
  ),
  MessageCategory.love: CategoryConfig(
    key: MessageCategory.love,
    emoji: '💛',
    label: 'Love',
    color: AppColors.love,
  ),
  MessageCategory.gratitude: CategoryConfig(
    key: MessageCategory.gratitude,
    emoji: '🙏',
    label: 'Gratitude',
    color: AppColors.gratitude,
  ),
  MessageCategory.encouragement: CategoryConfig(
    key: MessageCategory.encouragement,
    emoji: '🌈',
    label: 'Encouragement',
    color: AppColors.encouragement,
  ),
  MessageCategory.pride: CategoryConfig(
    key: MessageCategory.pride,
    emoji: '🏆',
    label: 'Pride',
    color: AppColors.pride,
  ),
  MessageCategory.support: CategoryConfig(
    key: MessageCategory.support,
    emoji: '🫶',
    label: 'Support',
    color: AppColors.support,
  ),
  MessageCategory.goodluck: CategoryConfig(
    key: MessageCategory.goodluck,
    emoji: '🍀',
    label: 'Good Luck',
    color: AppColors.goodLuck,
  ),
  MessageCategory.healing: CategoryConfig(
    key: MessageCategory.healing,
    emoji: '🌷',
    label: 'Healing',
    color: AppColors.healing,
  ),
  MessageCategory.friendship: CategoryConfig(
    key: MessageCategory.friendship,
    emoji: '🤝',
    label: 'Friendship',
    color: AppColors.friendship,
  ),
  MessageCategory.joy: CategoryConfig(
    key: MessageCategory.joy,
    emoji: '😄',
    label: 'Joy',
    color: AppColors.joy,
  ),
};

CategoryConfig getCategoryConfig(MessageCategory category) {
  return categoryConfigs[category]!;
}

MessageCategory? parseCategoryFromString(String value) {
  try {
    return MessageCategory.values.firstWhere((e) => e.name == value);
  } catch (_) {
    return null;
  }
}
