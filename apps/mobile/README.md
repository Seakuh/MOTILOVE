# MOTILOVE Mobile App

Flutter mobile app for MOTILOVE - Send motivation and love to friends.

## Setup

### 1. Install Dependencies

```bash
flutter pub get
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Update:
- `API_BASE_URL` - Backend API URL (e.g., `http://localhost:3000` for local dev)
- `CONTACT_HASH_SALT` - Must match backend salt

### 3. Firebase Setup

#### Android
1. Download `google-services.json` from Firebase Console
2. Place in `android/app/google-services.json`

#### iOS
1. Download `GoogleService-Info.plist` from Firebase Console
2. Place in `ios/Runner/GoogleService-Info.plist`

### 4. Run

```bash
# iOS
flutter run -d ios

# Android
flutter run -d android
```

## Project Structure

```
lib/
├── core/
│   ├── constants/       # Categories, Streaks
│   ├── models/          # User, Message
│   ├── router/          # go_router config
│   ├── services/        # API, Notifications
│   └── theme/           # Colors, Spacing, Theme
└── features/
    ├── onboarding/
    ├── home/
    ├── inbox/
    ├── send/
    ├── random/
    ├── profile/
    └── message_detail/
```

## Key Features

- 🔐 Anonymous authentication
- 💬 Send categorized messages (10 categories)
- 📱 Push notifications via FCM
- 🔥 Daily streak tracking with tiers
- ✨ XP gamification
- 🖼️ Avatar upload
- 🎲 Random recipient
- 🌈 Light theme with colorful borders

## Development

```bash
# Run tests
flutter test

# Analyze code
flutter analyze

# Format code
flutter format lib/

# Build APK (Android)
flutter build apk

# Build iOS
flutter build ios
```

## Troubleshooting

### FCM not working
- Check `google-services.json` / `GoogleService-Info.plist` are in place
- Verify Firebase project ID matches
- Check device permissions for notifications

### API connection fails
- Ensure backend is running
- Check `API_BASE_URL` in `.env`
- For iOS simulator: use `http://localhost:3000`
- For Android emulator: use `http://10.0.2.2:3000`

### Build issues
- Run `flutter clean && flutter pub get`
- Check Flutter version: `flutter --version`
- Update dependencies: `flutter pub upgrade`
