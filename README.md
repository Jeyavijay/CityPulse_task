# CityPulse

A React Native application for discovering and managing events using the Ticketmaster Discovery API, with Firebase authentication and Firestore for favorites management.

## Features

- 🔍 Search events by keyword and city using Ticketmaster Discovery API
- 🔐 Firebase Email/Password authentication
- ❤️ Save favorite events to Firestore
- 🗺️ Event details with map preview
- 🌐 RTL support for Arabic language
- 💾 Offline caching with encrypted storage
- 📱 Clean, modern UI with React Navigation

## Prerequisites

- Node.js >= 20
- React Native 0.81.4+
- iOS: Xcode and CocoaPods
- Android: Android Studio and JDK

## Installation

1. **Clone the repository and install dependencies:**

```bash
npm install
```

2. **Install iOS dependencies (iOS only):**

```bash
cd ios
pod install
cd ..
```

## Firebase Setup

### Step 1: Create Firebase Web App

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Click on "Add app" and select **Web** (</> icon)
4. Register your app with a nickname (e.g., "CityPulse Web")
5. Copy the Firebase configuration object

### Step 2: Configure Firebase in the App

1. Open `src/firebase/config.js`
2. Replace the placeholder values with your Firebase Web App config:

```javascript
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_AUTH_DOMAIN',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_STORAGE_BUCKET',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};
```

### Step 3: Enable Firebase Services

1. **Authentication:**
   - Go to Firebase Console > Authentication
   - Enable "Email/Password" sign-in method

2. **Firestore Database:**
   - Go to Firebase Console > **Firestore Database**
   - Click **"Create database"** button
   - Choose **"Start in production mode"** (recommended) or **"Start in test mode"** (for development)
   - Select a **location** for your database (choose the closest region to your users)
   - Click **"Enable"** and wait for the database to be created

### Step 4: Firestore Security Rules

**IMPORTANT:** You must configure security rules to allow users to read/write their own favourites.

1. Go to Firebase Console > **Firestore Database** > **Rules** tab
2. Replace the default rules with the following:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own favourites
    match /users/{userId}/favourites/{eventId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Click **"Publish"** to save the rules

**What these rules do:**
- Only authenticated users can access favourites
- Users can only read/write their own favourites (matching their `userId`)
- The `eventId` is used as the document ID in the `favourites` subcollection

**Data Structure in Firestore:**
```
users/
  └── {userId}/
      └── favourites/
          ├── {eventId1}/
          │   ├── eventId: "eventId1"
          │   └── addedAt: "2024-01-01T00:00:00.000Z"
          ├── {eventId2}/
          │   ├── eventId: "eventId2"
          │   └── addedAt: "2024-01-02T00:00:00.000Z"
          └── ...
```

**For Development/Testing:**
If you want to test without authentication restrictions, you can temporarily use test mode rules (NOT recommended for production):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 12, 31);
    }
  }
}
```

⚠️ **Warning:** Test mode rules allow anyone to read/write to your database. Only use for development and remember to switch back to production rules!

## Environment Configuration

The app uses environment-based API configuration. Set the environment variable:

```bash
# Development (default)
export ENV=dev

# UAT
export ENV=uat

# Production
export ENV=prod
```

Or modify `src/constants/api.js` to change the default environment.

## Running the App

### Start Metro Bundler

```bash
npm start
```

### Run on iOS

```bash
npm run ios
```

Or:

```bash
npx react-native run-ios
```

### Run on Android

```bash
npm run android
```

Or:

```bash
npx react-native run-android
```

## Testing

Run the test suite:

```bash
npm test
```

## Project Structure

```
CityPulse/
├── App.js                          # Main app entry point
├── src/
│   ├── navigation/
│   │   └── AppNavigator.jsx       # Navigation setup
│   ├── screens/
│   │   ├── SplashScreen/
│   │   │   ├── index.jsx
│   │   │   └── style.jsx
│   │   ├── LoginScreen/
│   │   │   ├── index.jsx
│   │   │   └── style.jsx
│   │   ├── SignupScreen/
│   │   │   ├── index.jsx
│   │   │   └── style.jsx
│   │   ├── HomeScreen/
│   │   │   ├── index.jsx
│   │   │   └── style.jsx
│   │   ├── EventDetailsScreen/
│   │   │   ├── index.jsx
│   │   │   └── style.jsx
│   │   └── ProfileScreen/
│   │       ├── index.jsx
│   │       └── style.jsx
│   ├── components/
│   │   ├── EventCard.jsx          # Event list item component
│   │   ├── FavouriteButton.jsx    # Favourite toggle button
│   │   └── SearchBar.jsx          # Search input component
│   ├── stores/
│   │   ├── MainStore.js           # MobX main store
│   │   └── StoreContext.js        # Store provider and hook
│   ├── hooks/
│   │   ├── useAuth.js             # Authentication hook
│   │   ├── useEvents.js           # Event search hook
│   │   └── useFavourites.js       # Favourites management hook
│   ├── services/
│   │   └── apiService.js          # HTTP service wrapper
│   ├── constants/
│   │   └── api.js                 # API endpoints and config
│   ├── firebase/
│   │   └── config.js              # Firebase initialization
│   └── utils/
│       └── asyncStorage.js        # Encrypted storage utilities
└── __tests__/
    └── useEvents.test.js          # Sample test file
```

## Key Technologies

- **React Native 0.81.4** - Mobile framework
- **React Navigation** - Navigation library
- **Firebase Web SDK** - Authentication and Firestore (NOT @react-native-firebase)
- **MobX** - State management
- **react-native-encrypted-storage** - Secure local storage
- **react-native-maps** - Map integration
- **Ticketmaster Discovery API** - Event data

## Important Notes

### Firebase Web SDK vs Native SDK

This app uses **Firebase Web SDK** (modular v9+) instead of `@react-native-firebase/*` native libraries to avoid CocoaPods dependency issues. All Firebase operations are handled through the Web SDK.

### API Key

The Ticketmaster Discovery API key is included in the code for development purposes. For production, consider moving it to environment variables or secure storage.

### RTL Support

The app includes basic RTL support for Arabic. When switching to Arabic, the app layout will flip. Note that a full app restart may be required for RTL changes to take full effect.

## Troubleshooting

### iOS Build Issues

If you encounter build errors:

1. Clean the build folder:
   ```bash
   cd ios
   xcodebuild clean
   cd ..
   ```

2. Reinstall pods:
   ```bash
   cd ios
   rm -rf Pods Podfile.lock
   pod install
   cd ..
   ```

### Android Build Issues

1. Clean Gradle cache:
   ```bash
   cd android
   ./gradlew clean
   cd ..
   ```

### Firebase Connection Issues

- Verify your Firebase config in `src/firebase/config.js`
- Check that Authentication and Firestore are enabled in Firebase Console
- Ensure your security rules allow authenticated users to read/write

## License

Private project - All rights reserved
