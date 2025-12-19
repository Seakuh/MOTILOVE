# MOTILOVE Quick Setup Guide

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js >= 18
- ✅ Flutter >= 3.19
- ✅ Docker & Docker Compose
- ✅ Firebase account (for FCM)
- ✅ Hetzner Object Storage account (or compatible S3)

## Step-by-Step Setup

### 1. Install Dependencies

```bash
# Backend
cd apps/api
npm install
cd ../..

# Mobile
cd apps/mobile
flutter pub get
cd ../..
```

### 2. Setup Environment Variables

#### Backend (`apps/api/.env`)
```bash
cd apps/api
cp .env.example .env
```

Edit `.env` and fill in:
- `MONGO_URI=mongodb://localhost:27017/motilove`
- `JWT_SECRET=your-secret-key`
- `CONTACT_HASH_SALT=your-salt-here`
- `HETZNER_ACCESS_KEY=your-key`
- `HETZNER_SECRET_KEY=your-secret`
- `HETZNER_BUCKET_NAME=motilove-images`
- `FCM_SERVICE_ACCOUNT_PATH=./firebase-service-account.json`

#### Mobile (`apps/mobile/.env`)
```bash
cd apps/mobile
cp .env.example .env
```

Edit `.env`:
- `API_BASE_URL=http://localhost:3000`
- `CONTACT_HASH_SALT=<same-as-backend>`

### 3. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create project (or use existing)
3. Download service account key:
   - Settings → Service Accounts → Generate new private key
   - Save as `apps/api/firebase-service-account.json`

4. Setup mobile apps:
   - **Android**: Download `google-services.json` → `apps/mobile/android/app/`
   - **iOS**: Download `GoogleService-Info.plist` → `apps/mobile/ios/Runner/`

### 4. Start MongoDB

```bash
cd infra
docker-compose up -d
```

Verify: `docker ps` should show `motilove-mongodb` running

### 5. Start Backend

```bash
cd apps/api
npm run start:dev
```

You should see:
```
🚀 MOTILOVE API running on http://localhost:3000
📚 Swagger docs available at http://localhost:3000/api
```

### 6. Run Mobile App

**iOS:**
```bash
cd apps/mobile
flutter run -d ios
```

**Android:**
```bash
cd apps/mobile
flutter run -d android
```

## First Run Test

1. Open app on Device 1
2. Complete onboarding → set username "userA"
3. Open app on Device 2
4. Complete onboarding → set username "userB"
5. On Device 1:
   - Go to Send tab
   - Search "userB"
   - Select Motivation category
   - Send "You got this!"
6. Device 2 should receive:
   - Push notification
   - Message in Inbox

## Common Issues

### "Cannot connect to backend"
- Check backend is running: `curl http://localhost:3000`
- For Android emulator, use `http://10.0.2.2:3000` in `.env`

### "MongoDB connection failed"
- Check Docker: `docker ps`
- Restart: `cd infra && docker-compose restart`

### "Push notifications not working"
- Verify Firebase config files are in place
- Check device notification permissions
- Check backend logs for FCM errors

### "Image upload fails"
- Verify Hetzner credentials in backend `.env`
- Test endpoint manually: `https://hel1.your-objectstorage.com`

## Next Steps

- ✅ Read full [README.md](./README.md) for detailed documentation
- ✅ Test Two-Device Push Acceptance Test (see README)
- ✅ Explore API at `http://localhost:3000/api`
- ✅ Check backend logs for any errors

## Development Commands

```bash
# Backend
cd apps/api
npm run test              # Run tests
npm run lint              # Check linting
npm run format            # Format code

# Mobile
cd apps/mobile
flutter test              # Run tests
flutter analyze           # Analyze code
flutter build apk         # Build Android APK
```

## Support

For issues:
1. Check this guide
2. Read README.md troubleshooting section
3. Check backend logs (`apps/api/`)
4. Check Flutter logs (`flutter logs`)
5. Verify Firebase Console for FCM delivery status

---

Made with 💛 by the MOTILOVE team
