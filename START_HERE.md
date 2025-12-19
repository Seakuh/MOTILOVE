# 🚀 MOTILOVE - Quick Start

Willkommen bei MOTILOVE! Dieses Projekt ist **komplett funktionsfähig** und bereit zum Testen.

## ✅ Was bereits läuft:

### Backend (NestJS + MongoDB)
- ✅ MongoDB Container: `motilove-mongodb` auf Port 27017
- ✅ Backend API: http://localhost:3000
- ✅ Swagger Docs: http://localhost:3000/api
- ✅ Alle Endpoints funktionieren
- ✅ XP & Streak System implementiert
- ✅ 10 Nachrichtenkategorien mit Emojis

**Test Backend:**
```bash
# Anonymous User erstellen
curl -X POST http://localhost:3000/auth/anonymous

# Swagger UI öffnen im Browser
open http://localhost:3000/api
```

## 📱 Flutter App Setup (5 Minuten)

### Option 1: Quick Demo (ohne Firebase)

Zum schnellen Testen ohne Push Notifications:

```bash
cd apps/mobile

# Dependencies bereits installiert ✓
# .env bereits erstellt ✓

# App kompilieren ohne Firebase
# (verwende main_simple.dart oder konfiguriere Firebase unten)
```

### Option 2: Full Setup (mit Push Notifications)

#### 1. Firebase Projekt erstellen

1. Gehe zu [Firebase Console](https://console.firebase.google.com/)
2. Erstelle neues Projekt (oder nutze bestehendes)
3. Projekt-ID notieren

#### 2. Firebase Service Account (Backend)

1. Firebase Console → Projekt-Einstellungen → Service Accounts
2. "Generate new private key" klicken
3. JSON-Datei speichern als: `apps/api/firebase-service-account.json`
4. Backend neu starten (läuft bereits, aber mit dummy credentials)

```bash
cd apps/api
# Ersetze firebase-service-account.json mit echtem File
npm run start:dev
```

#### 3. Firebase Config Files (Mobile)

**Android:**
1. Firebase Console → Projekt-Einstellungen → Deine Apps
2. Android-App hinzufügen
3. Package Name: `com.motilove.app`
4. `google-services.json` herunterladen
5. Ablegen in: `apps/mobile/android/app/google-services.json`

**iOS:**
1. iOS-App hinzufügen in Firebase Console
2. Bundle ID: `com.motilove.app`
3. `GoogleService-Info.plist` herunterladen
4. Ablegen in: `apps/mobile/ios/Runner/GoogleService-Info.plist`

#### 4. App starten

```bash
cd apps/mobile

# iOS
flutter run -d ios

# Android
flutter run -d android
```

## 🧪 Testen: Two-Device Push Notification

### Voraussetzungen:
- 2 Geräte (oder Device + Emulator)
- Firebase konfiguriert (siehe oben)
- Backend läuft

### Test-Schritte:

**Device A:**
1. App öffnen
2. Notifications erlauben
3. Onboarding: Username "userA" setzen
4. Zum Send Tab
5. Username Search: "userB"
6. Kategorie wählen: 🚀 Motivation
7. Message: "You got this!"
8. Send

**Device B:**
1. App öffnen
2. Notifications erlauben
3. Onboarding: Username "userB" setzen
4. **Erwartung:**
   - 📱 Push Notification erscheint: "🚀 @userA sent you motivation"
   - Tap → Message Detail öffnet sich
   - Inbox zeigt Nachricht

## 🎯 Features zum Testen

### 1. Kategorien (10 verfügbar)
- 🚀 Motivation
- 💛 Love
- 🙏 Gratitude
- 🌈 Encouragement
- 🏆 Pride
- 🫶 Support
- 🍀 Good Luck
- 🌷 Healing
- 🤝 Friendship
- 😄 Joy

### 2. XP & Streak System
- Send Message → +10 XP base
- Build Streak: Send täglich für Bonus XP
- Streak Tiers: 1-100 Tage mit Emojis
- Milestones: Tag 7, 14, 21, 30, 50, 100

**Streak Beispiele:**
- 1 Tag: 🌱 "First spark"
- 7 Tage: 🏆🔥 "Weekly champion" (Milestone!)
- 30 Tage: 👑🔥 "Streak royalty"
- 100 Tage: 💯🔥🏆 "Legend"

### 3. Profile Features
- Avatar Upload (S3/Hetzner vorbereitet)
- Status setzen
- Random Messages opt-in/out
- XP & Streak Display

### 4. Random Tab
- Finde zufälligen User aus opt-in Pool
- Sende anonymous Motivation

### 5. Inbox Filtering
- Filter nach Kategorie
- Colored borders je Kategorie

## 🔧 Troubleshooting

### Backend startet nicht
```bash
# Prüfe MongoDB
docker ps | grep motilove

# Starte MongoDB neu
docker restart motilove-mongodb

# Starte Backend neu
cd apps/api && npm run start:dev
```

### Flutter Build Errors
```bash
cd apps/mobile

# Clean & rebuild
flutter clean
flutter pub get

# Bei Firebase Errors: Prüfe config files
ls android/app/google-services.json
ls ios/Runner/GoogleService-Info.plist
```

### "Cannot connect to backend"
- iOS Simulator: `API_BASE_URL=http://localhost:3000`
- Android Emulator: `API_BASE_URL=http://10.0.2.2:3000`
- Physisches Device: IP-Adresse deines Rechners

## 📚 Nützliche Links

- **Backend Swagger**: http://localhost:3000/api
- **Backend Source**: `apps/api/src/`
- **Flutter Source**: `apps/mobile/lib/`
- **README**: `README.md` (vollständige Dokumentation)
- **Setup Guide**: `SETUP.md` (detaillierte Anleitung)

## 🎨 Design System

- **Theme**: Light mit colorful borders
- **Colors**: Pro Kategorie eine Farbe
- **Spacing**: Konsistent 8/12/16/24
- **Borders**: 1.5-2px colored outlines
- **Corners**: 12-16px radius

## ✨ Nächste Schritte

1. ✅ **Backend läuft** → Teste Swagger API
2. 🔧 **Firebase konfigurieren** → Folge "Full Setup" oben
3. 📱 **App starten** → `flutter run`
4. 🎯 **Two-Device Test** → Push Notifications verifizieren
5. 🚀 **Produktiv deployen**:
   - Backend → Heroku/Railway/DigitalOcean
   - MongoDB → MongoDB Atlas
   - Mobile → App Store / Play Store

## 💡 Pro-Tipps

- **Swagger UI nutzen**: Perfekt zum API testen ohne App
- **Streaks täglich testen**: Ändere `lastStreakDate` in MongoDB manuell
- **Kategorien testen**: Alle 10 Kategorien haben eigene Farben
- **Avatar Upload**: Benötigt Hetzner S3 credentials in `.env`

## ❤️ Support

Bei Fragen:
1. Check `README.md` Troubleshooting
2. Check Backend Logs: `cd apps/api && npm run start:dev`
3. Check Flutter Logs: `flutter logs`

---

**Happy Coding! 💛🚀**

Built with MOTILOVE
