# CityPulse

A React Native application for discovering and managing events using the Ticketmaster Discovery API, with Firebase authentication and Firestore for favorites management.

## 📱 Download & Install

### Android APK

**Direct Download:**
- [Download Release APK](builds/android/app-release.apk) (Latest stable build)

**Install via Diawi:**
- Scan QR code or visit: [https://i.diawi.com/ikpwMs](https://i.diawi.com/ikpwMs)
- Open the link on your Android device
- Tap "Download application" to install

**App Details:**
- Version: 1.0
- Build: 1
- Package: `com.citypulse.uae.com`
- Size: ~61 MB
- Min Android: 7.0 (API 24)
- Target Android: API 36

## 📸 Screenshots

> 📝 **Note:** Screenshots will be added soon. To add screenshots:
> 1. Take screenshots of your app (see [screenshots/README.md](./screenshots/README.md) for guidelines)
> 2. Save them in the `screenshots/` directory with these names:
>    - `splash.png` - Splash screen
>    - `login.png` - Login screen
>    - `signup.png` - Signup screen
>    - `home.png` - Home screen with event search
>    - `event-details.png` - Event details screen with map
>    - `profile.png` - Profile screen with settings
>    - `event-card.png` - Event card component
> 3. Uncomment the screenshot section below in the README

<!-- Screenshots section - Uncomment when images are added
<div align="center">

### Splash Screen
![Splash Screen](screenshots/splash.png)

### Login & Signup
![Login Screen](screenshots/login.png) | ![Signup Screen](screenshots/signup.png)

### Home & Event Search
![Home Screen](screenshots/home.png) | ![Event Details](screenshots/event-details.png)

### Profile & Settings
![Profile Screen](screenshots/profile.png) | ![Event Card](screenshots/event-card.png)

</div>
-->

## Features

- 🔍 **Event Search** - Search events by keyword and city using Ticketmaster Discovery API with debounced input (300ms)
- 🔐 **Firebase Authentication** - Email/Password authentication with show/hide password functionality
- ❤️ **Favorites Management** - Save favorite events to Firestore with real-time synchronization
- 🗺️ **Interactive Maps** - Event details with map preview showing event location and user's current location with distance calculation
- 🔒 **Biometric Authentication** - Face ID/Touch ID support with device PIN/passcode fallback
- 🌐 **Localization & RTL** - Full i18next support for English and Arabic with RTL layout switching
- 💾 **Offline Caching** - Cache last search results using AsyncStorage
- 📱 **Modern UI** - Vibrant orange-to-red gradient theme with sophisticated card-based design
- 📏 **Responsive Design** - Dynamic sizing utilities for fonts and dimensions across all screen sizes
- 🎨 **Design System** - Centralized color constants and common components (Header, EventCard, etc.)
- ⚡ **Global Loader** - Common loading indicator with Modal overlay for all async operations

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

3. **Apply patches (if any):**

The project uses `patch-package` to apply patches. Patches are automatically applied after `npm install` via the `postinstall` script.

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

## Google Maps Setup (Android)

For Android, you need to configure Google Maps API key:

1. **Get Google Maps API Key:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a project or select existing one
   - Enable "Maps SDK for Android" API
   - Create credentials (API Key)
   - Copy your API key

2. **Add API Key to AndroidManifest.xml:**
   - The API key is already configured in `android/app/src/main/AndroidManifest.xml`
   - Update the value if needed:
   ```xml
   <meta-data
       android:name="com.google.android.geo.API_KEY"
       android:value="YOUR_API_KEY_HERE" />
   ```

3. **Add API Key to google_maps_api.xml:**
   - Update `android/app/src/main/res/values/google_maps_api.xml`:
   ```xml
   <resources>
       <string name="google_maps_key">YOUR_API_KEY_HERE</string>
   </resources>
   ```

4. **Enable Required APIs in Google Cloud Console:**
   - Maps SDK for Android
   - Maps SDK for iOS (if building for iOS)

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

### Install Pre-built APK

1. **Download from repository:**
   - Download `builds/android/app-release.apk` from this repository
   - Transfer to your Android device
   - Enable "Install from Unknown Sources" in device settings
   - Open and install the APK

2. **Install via Diawi (Recommended):**
   - Visit [https://i.diawi.com/ikpwMs](https://i.diawi.com/ikpwMs) on your Android device
   - Tap "Download application"
   - Follow the installation prompts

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
│   │   ├── EventCard.jsx          # Sophisticated event card with image overlay
│   │   ├── FavouriteButton.jsx    # Favourite toggle with FontAwesome icons
│   │   ├── SearchBar.jsx          # Search input with icons
│   │   └── Header.jsx             # Common header with back button
│   ├── stores/
│   │   ├── MainStore.js           # MobX main store (singleton)
│   │   └── StoreContext.js        # Store provider and useStore hook
│   ├── hooks/
│   │   ├── useAuth.js             # Authentication hook
│   │   ├── useEvents.js           # Event search hook with caching
│   │   ├── useFavourites.js       # Favourites management hook
│   │   ├── useBiometric.js        # Biometric authentication hook
│   │   ├── useDebounce.js         # Debounce hook for search
│   │   └── useLocationPermission.js # Location permission hook
│   ├── services/
│   │   └── apiService.js          # HTTP service wrapper with logging
│   ├── constants/
│   │   ├── api.js                 # API endpoints and environment config
│   │   └── colors.js              # Centralized color constants
│   ├── firebase/
│   │   └── config.js              # Firebase Web SDK initialization
│   ├── i18n/
│   │   └── index.js               # i18next configuration
│   ├── locales/
│   │   ├── en.json                # English translations
│   │   └── ar.json                # Arabic translations
│   └── utils/
│       ├── asyncStorage.js        # AsyncStorage utilities
│       ├── biometric.js           # Biometric authentication utilities
│       ├── distance.js            # Distance calculation (Haversine)
│       ├── locationPermission.js  # Location permission utilities
│       └── responsive.js          # Responsive sizing utilities
├── android/
│   ├── UPDATE_APP_ICON.md         # Guide for updating app icon
│   ├── build-release.sh           # Release build script
│   └── generate-release-keystore.sh # Keystore generation script
├── RELEASE_BUILD.md                # Android release build guide
└── __tests__/
    └── useEvents.test.js          # Sample test file
```

## Key Technologies

- **React Native 0.81.4** - Mobile framework (New Architecture enabled)
- **React Navigation** - Stack and Bottom Tab navigation
- **Firebase Web SDK v12.6.0** - Authentication and Firestore (modular v9+)
- **MobX 6.15.0** - State management with singleton store pattern
- **@react-native-async-storage/async-storage** - Local storage for caching and preferences
- **react-native-maps** - Map integration with Google Maps
- **@sbaiahmed1/react-native-biometrics** - Biometric authentication (Face ID/Touch ID)
- **i18next & react-i18next** - Internationalization with RTL support
- **react-native-get-location** - Current location services
- **react-native-permissions** - Location permission handling
- **react-native-restart** - App restart for language changes
- **@react-native-vector-icons/fontawesome** - Icon library
- **Ticketmaster Discovery API** - Event data source

## Important Notes

### Firebase Web SDK vs Native SDK

This app uses **Firebase Web SDK** (modular v9+) instead of `@react-native-firebase/*` native libraries to avoid CocoaPods dependency issues. All Firebase operations are handled through the Web SDK.

### API Key

The Ticketmaster Discovery API key is included in the code for development purposes. For production, consider moving it to environment variables or secure storage.

### RTL Support

The app includes full RTL support for Arabic using `i18next` and `I18nManager.forceRTL()`. When switching to Arabic:
- The app layout automatically flips
- A restart prompt appears to apply changes
- Language preference is persisted in AsyncStorage
- If restart is cancelled, the language reverts to previous setting

### Biometric Authentication

The app supports biometric authentication (Face ID/Touch ID) with device PIN/passcode fallback:
- Enable/disable from Profile screen
- Preference stored in AsyncStorage
- Automatically prompts on app launch if enabled
- Falls back to device PIN if biometric fails or is cancelled

### Global Loader

A common loading indicator is implemented at the AppNavigator level:
- Uses Modal component for proper z-index handling
- Automatically shows when `store.isLoading` is true
- Appears on top of all screens during async operations
- Used for login, signup, and other loading states

### Responsive Design

The app uses responsive sizing utilities:
- `getFontSize(baseSize)` - Scales fonts based on screen width
- `getDimension(baseSize)` - Scales dimensions based on screen width
- Base width: 375px (iPhone standard)
- Applied consistently throughout all screens and components

### Color System

Centralized color constants in `src/constants/colors.js`:
- Vibrant orange-to-red gradient theme (#FF6B35 → #E63946)
- Consistent color usage across all components
- Easy theming and maintenance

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

1. **Safe Clean (Recommended):**
   ```bash
   ./clean-android.sh
   ```
   Or manually:
   ```bash
   cd android
   ./clean-safe.sh
   ```

2. **Standard Clean:**
   ```bash
   cd android
   ./gradlew clean
   cd ..
   ```

3. **Common Issues:**
   - **CMake errors**: Use the safe clean script to avoid codegen directory issues
   - **Package mismatch**: Ensure `applicationId` in `build.gradle` matches package structure
   - **Google Services**: Ensure `google-services.json` is in `android/app/` and plugin is applied

### Android Release Build

For generating release builds, see [RELEASE_BUILD.md](./RELEASE_BUILD.md) for detailed instructions.

Quick steps:
1. Generate keystore: `cd android && ./generate-release-keystore.sh`
2. Configure credentials in `android/gradle.properties`
3. Build: `cd android && ./build-release.sh`

### Firebase Connection Issues

- Verify your Firebase config in `src/firebase/config.js`
- Check that Authentication and Firestore are enabled in Firebase Console
- Ensure your security rules allow authenticated users to read/write
- For Android: Ensure `google-services.json` is in `android/app/` directory
- For iOS: Ensure `GoogleService-Info.plist` is in `ios/` directory

### Google Maps Not Showing (Android)

- Verify Google Maps API key is set in `AndroidManifest.xml` and `google_maps_api.xml`
- Ensure "Maps SDK for Android" is enabled in Google Cloud Console
- Check that the API key has proper restrictions (if any)
- Verify location permissions are granted

### Loader Not Showing

- Ensure components using `store.isLoading` are wrapped with `observer()` from MobX
- Check that `store.isLoading` is being set to `true` in async operations
- Verify GlobalLoader is rendered at AppNavigator level

### App Icon Update

For updating the Android app icon, see [android/UPDATE_APP_ICON.md](./android/UPDATE_APP_ICON.md) for detailed instructions.

## Build Files & Distribution

### Release Builds

Pre-built release APKs are available in the `builds/` directory:
- **Latest Release:** [builds/android/app-release.apk](builds/android/app-release.apk)
- **Install via Diawi:** [https://i.diawi.com/ikpwMs](https://i.diawi.com/ikpwMs)

### Screenshots

App screenshots are located in the `screenshots/` directory. See [screenshots/README.md](./screenshots/README.md) for guidelines on adding screenshots.

## License

Private project - All rights reserved
