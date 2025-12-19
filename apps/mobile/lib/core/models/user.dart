class User {
  final String id;
  final String? username;
  final String? displayName;
  final String? bio;
  final String? avatarUrl;
  final String? statusText;
  final bool randomOptIn;
  final int xpTotal;
  final int streakCount;
  final String? lastStreakDate;

  User({
    required this.id,
    this.username,
    this.displayName,
    this.bio,
    this.avatarUrl,
    this.statusText,
    this.randomOptIn = false,
    this.xpTotal = 0,
    this.streakCount = 0,
    this.lastStreakDate,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['_id'] ?? json['id'],
      username: json['username'],
      displayName: json['displayName'],
      bio: json['bio'],
      avatarUrl: json['avatarUrl'],
      statusText: json['statusText'],
      randomOptIn: json['randomOptIn'] ?? false,
      xpTotal: json['xpTotal'] ?? 0,
      streakCount: json['streakCount'] ?? 0,
      lastStreakDate: json['lastStreakDate'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      '_id': id,
      'username': username,
      'displayName': displayName,
      'bio': bio,
      'avatarUrl': avatarUrl,
      'statusText': statusText,
      'randomOptIn': randomOptIn,
      'xpTotal': xpTotal,
      'streakCount': streakCount,
      'lastStreakDate': lastStreakDate,
    };
  }
}
