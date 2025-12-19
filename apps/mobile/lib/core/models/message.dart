import '../constants/categories.dart';
import 'user.dart';

class Message {
  final String id;
  final String fromUserId;
  final String toUserId;
  final String text;
  final MessageCategory category;
  final DateTime createdAt;
  final DateTime? readAt;
  final User? sender;

  Message({
    required this.id,
    required this.fromUserId,
    required this.toUserId,
    required this.text,
    required this.category,
    required this.createdAt,
    this.readAt,
    this.sender,
  });

  factory Message.fromJson(Map<String, dynamic> json) {
    return Message(
      id: json['_id'] ?? json['id'],
      fromUserId: json['fromUserId'] is Map ? json['fromUserId']['_id'] : json['fromUserId'],
      toUserId: json['toUserId'] is Map ? json['toUserId']['_id'] : json['toUserId'],
      text: json['text'],
      category: parseCategoryFromString(json['category']) ?? MessageCategory.love,
      createdAt: DateTime.parse(json['createdAt']),
      readAt: json['readAt'] != null ? DateTime.parse(json['readAt']) : null,
      sender: json['fromUserId'] is Map ? User.fromJson(json['fromUserId']) : null,
    );
  }
}
