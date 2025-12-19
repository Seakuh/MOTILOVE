# MOTILOVE 💛

A mobile app where users send each other motivation and love messages with push notifications.

## Project Structure

```
MOTILOVE/
├── apps/
│   ├── api/          # NestJS Backend
│   └── mobile/       # Flutter App
├── infra/
│   └── docker-compose.yml
└── README.md
```

## Features

- 🔐 Anonymous authentication with optional username
- 💬 Send categorized messages (10 categories with emojis)
- 📱 Push notifications via FCM
- 🔥 Daily streak system with tiers & milestone celebrations
- ✨ XP gamification
- 🖼️ Profile avatars (S3/Hetzner Object Storage)
- 🎲 Random recipient discovery
- 👥 Contact matching (privacy-focused, hashed phone numbers)
- 🌈 Light theme with colorful borders
- 🌍 English UI with emoji-driven design

## Tech Stack

### Backend
- NestJS (TypeScript)
- MongoDB + Mongoose
- JWT Authentication
- Firebase Admin SDK (Push)
- AWS SDK S3 (Hetzner Object Storage)
- Swagger/OpenAPI

### Mobile
- Flutter
- Riverpod (State Management)
- go_router (Navigation + Deep Linking)
- Dio (HTTP Client)
- firebase_messaging
- image_picker

## Prerequisites

- Node.js >= 18
- Flutter >= 3.19
- Docker & Docker Compose
- MongoDB (via Docker)
- Firebase Project (for FCM)
- Hetzner Object Storage Account (or compatible S3)

## Quick Start

### 1. Clone & Install

```bash
git clone <repo>
cd MOTILOVE

# Backend
cd apps/api
npm install

# Mobile
cd ../mobile
flutter pub get
```

### 2. Environment Setup

Copy `.env.example` files and fill in your credentials:

```bash
# Backend
cp apps/api/.env.example apps/api/.env

# Mobile
cp apps/mobile/.env.example apps/mobile/.env
```

**Backend `.env` required:**
- `MONGO_URI`
- `JWT_SECRET`
- `HETZNER_ACCESS_KEY`, `HETZNER_SECRET_KEY`, `HETZNER_BUCKET_NAME`
- `FCM_SERVICE_ACCOUNT_PATH` (path to Firebase service account JSON)
- `CONTACT_HASH_SALT`

**Mobile `.env` required:**
- `API_BASE_URL` (e.g., `http://localhost:3000`)
- `CONTACT_HASH_SALT` (same as backend)

### 3. Firebase Setup

#### Backend
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing)
3. Go to Project Settings → Service Accounts
4. Click "Generate new private key"
5. Save JSON file to `apps/api/firebase-service-account.json`
6. Set `FCM_SERVICE_ACCOUNT_PATH=./firebase-service-account.json` in `.env`

#### Mobile (Android)
1. In Firebase Console → Project Settings → Your apps → Add Android app
2. Package name: `com.motilove.app` (or your choice, update in `android/app/build.gradle`)
3. Download `google-services.json`
4. Place in `apps/mobile/android/app/google-services.json`

#### Mobile (iOS)
1. Add iOS app in Firebase Console
2. Bundle ID: `com.motilove.app`
3. Download `GoogleService-Info.plist`
4. Place in `apps/mobile/ios/Runner/GoogleService-Info.plist`

### 4. Hetzner Object Storage Setup

1. Sign up at [Hetzner Storage](https://www.hetzner.com/storage/object-storage)
2. Create a bucket (e.g., `motilove-images`)
3. Generate access key & secret key
4. Add to backend `.env`:
   ```
   HETZNER_ACCESS_KEY=your_access_key
   HETZNER_SECRET_KEY=your_secret_key
   HETZNER_BUCKET_NAME=motilove-images
   ```

### 5. Start MongoDB

```bash
cd infra
docker-compose up -d
```

### 6. Run Backend

```bash
cd apps/api
npm run start:dev
```

API will be available at `http://localhost:3000`
Swagger docs at `http://localhost:3000/api`

### 7. Run Mobile App

```bash
cd apps/mobile

# iOS
flutter run -d ios

# Android
flutter run -d android
```

## Acceptance Test: Two-Device Push Notification

This test verifies the core feature: sending a message triggers a push notification on the recipient's device.

### Prerequisites
- 2 physical devices (or 1 device + 1 emulator)
- Both devices have the app installed and FCM configured
- Backend is running and accessible from both devices

### Test Steps

1. **Device A Setup**
   - Open MOTILOVE app
   - Allow notifications when prompted
   - Complete onboarding (anonymous login)
   - Set username: `userA`
   - Go to Profile → note the User ID

2. **Device B Setup**
   - Open MOTILOVE app on second device
   - Allow notifications
   - Complete onboarding
   - Set username: `userB`

3. **Verify Token Registration**
   - Check backend logs for FCM token registration for both users
   - Look for: `Device token registered for user: <userId>`

4. **Send Message (Device A → User B)**
   - On Device A, go to Send tab
   - Select "Username Search"
   - Search for `userB`
   - Select a category (e.g., 🚀 Motivation)
   - Type message: "You got this!"
   - Send

5. **Expected Results on Device B**
   - **Push notification appears** (even if app is in background/terminated)
   - Notification shows:
     - Sender: `@userA`
     - Category emoji: 🚀
     - Preview: "You got this!"
   - **Tap notification** → app opens to Message Detail screen
   - Message shows:
     - Sender avatar + username
     - Category chip (🚀 Motivation)
     - Full text
     - Timestamp

6. **Verify in Inbox (Device B)**
   - Open Inbox tab
   - Message appears at top of list
   - Shows sender, category chip, preview

### Troubleshooting

**No push received?**
- Check backend logs for push send errors
- Verify FCM token is registered: `POST /devices/token`
- Check Firebase Console → Cloud Messaging for delivery status
- Ensure device has internet connection
- iOS: Check notification permissions in Settings
- Android: Check notification permissions + battery optimization settings

**Push received but tap doesn't open message?**
- Check deep linking configuration in `go_router`
- Verify `messageId` is in push payload
- Check app logs for navigation errors

## Message Categories

| Category      | Emoji | Color (Hex) | Example               |
|---------------|-------|-------------|-----------------------|
| Motivation    | 🚀    | #3B82F6     | "You've got this!"    |
| Love          | 💛    | #F59E0B     | "Thinking of you."    |
| Gratitude     | 🙏    | #22C55E     | "Thanks for being you."|
| Encouragement | 🌈    | #A855F7     | "One step at a time." |
| Pride         | 🏆    | #F97316     | "I'm proud of you!"   |
| Support       | 🫶    | #14B8A6     | "I'm here for you."   |
| Good Luck     | 🍀    | #10B981     | "Lucky vibes!"        |
| Healing       | 🌷    | #EC4899     | "Take care."          |
| Friendship    | 🤝    | #6366F1     | "Appreciate you."     |
| Joy           | 😄    | #FB7185     | "Smile break!"        |

## Streak System (UTC-based)

Users build streaks by sending at least 1 message per day.

### Streak Tiers

| Days  | Emoji      | Label                |
|-------|------------|----------------------|
| 1     | 🌱         | First spark          |
| 2     | 🔥         | Warm-up              |
| 3     | 🔥✨       | Getting consistent   |
| 4     | 🔥🔥       | On a roll            |
| 5     | 🌟🔥       | Bright streak        |
| 6     | 🚀🔥       | Boost mode           |
| 7     | 🏆🔥       | Weekly champion      |
| 10    | 💎🔥       | Diamond streak       |
| 14    | 🦄🔥       | Unicorn consistency  |
| 21    | 🧠💪🔥     | Habit formed         |
| 30    | 👑🔥       | Streak royalty       |
| 50    | 🥇🔥       | Gold standard        |
| 100   | 💯🔥🏆     | Legend               |

### Milestones (Special Celebrations)
Days **7, 14, 21, 30, 50, 100** trigger a celebration modal in the app.

### Streak Logic (Backend)
- Streaks are calculated in **UTC**
- `lastStreakDate` stores the last send date (YYYY-MM-DD UTC)
- On message send:
  - If today (UTC) → streak unchanged
  - If yesterday (UTC) → `streakCount += 1`
  - If earlier → `streakCount = 1` (reset)

### XP Bonus
- Base XP per message: **+10 XP**
- Streak bonus (if `streakCount >= 2`):
  - `bonus = min(streakCount, 10) * 2`
  - Total XP = `10 + bonus`

## Privacy & Contact Matching

- Phone numbers are **never stored in plaintext**
- Contact sync uses **SHA-256 hashing** with app-specific salt
- Backend only stores `phoneHash` (optional)
- User consent required before accessing contacts
- No SMS verification in MVP (user optionally provides phone number for matching)

## API Documentation

Once backend is running, visit:
- Swagger UI: `http://localhost:3000/api`

### Key Endpoints

#### Auth
- `POST /auth/anonymous` - Create anonymous user + JWT
- `POST /auth/username` - Claim username

#### User
- `GET /me` - Get current user
- `PATCH /me/profile` - Update displayName, bio
- `PATCH /me/status` - Update status text
- `POST /me/avatar` - Upload avatar image
- `PATCH /me/random-opt` - Toggle random pool opt-in

#### Discovery
- `GET /users/search?query=...` - Search by username
- `GET /users/random` - Get random opt-in user
- `POST /contacts/sync` - Sync hashed contacts

#### Messaging
- `POST /messages` - Send message (returns XP + streak info)
- `GET /messages/inbox?category=...` - Get inbox (optional filter)
- `GET /messages/:id` - Get message detail

#### Devices
- `POST /devices/token` - Register FCM token

## Development

### Backend Tests
```bash
cd apps/api
npm run test
npm run test:e2e
```

### Mobile Tests
```bash
cd apps/mobile
flutter test
```

### Backend Linting
```bash
cd apps/api
npm run lint
npm run format
```

### Mobile Linting
```bash
cd apps/mobile
flutter analyze
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure Docker container is running: `docker ps`
- Check `MONGO_URI` in `.env`
- Default: `mongodb://localhost:27017/motilove`

### Image Upload Fails
- Verify Hetzner credentials in `.env`
- Check bucket permissions (public-read ACL)
- Test endpoint: `https://hel1.your-objectstorage.com`

### Push Notifications Not Working
- See "Acceptance Test" section above
- Verify Firebase service account JSON path
- Check FCM token registration in backend logs
- iOS: ensure `GoogleService-Info.plist` is in Xcode project

### Streak Not Updating
- Streaks are UTC-based; client shows local time but logic is UTC
- Check backend logs for streak calculation
- Verify `lastStreakDate` in MongoDB

## Architecture Notes

### Backend
- **Modular structure**: Auth, Users, Messages, Devices, Image modules
- **DTOs**: Class-validator for all inputs
- **Guards**: JWT auth guard on protected routes
- **Interceptors**: Logging, error handling
- **Services**: Business logic isolated from controllers

### Mobile
- **Feature-first structure**: `lib/features/auth`, `/inbox`, `/profile`, etc.
- **Riverpod**: Providers for state + API calls
- **go_router**: Declarative routing + deep linking
- **Models**: json_serializable for API responses
- **Design System**: `lib/core/theme/` - colors, spacing, components

## License

MIT

## Support

For issues, please check:
1. This README troubleshooting section
2. Backend logs (`apps/api/`)
3. Flutter logs (`flutter logs`)
4. Firebase Console (for push delivery)

---

Built with 💛 by the MOTILOVE team
# MOTILOVE
