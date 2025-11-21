# Android Release Build Guide

This guide explains how to generate a release build for the CityPulse Android app.

## Prerequisites

- Java JDK installed
- Android SDK configured
- `keytool` command available (comes with JDK)

## Step 1: Generate Release Keystore

**Option A: Using the provided script (Recommended)**

```bash
cd android
./generate-release-keystore.sh
```

Follow the prompts to:
- Enter a strong keystore password (save this securely!)
- Enter a key password (can be same as keystore password)
- Enter your name and organization details

**Option B: Manual generation**

```bash
cd android/app
keytool -genkeypair -v -storetype PKCS12 -keystore citypulse-release.keystore -alias citypulse-key -keyalg RSA -keysize 2048 -validity 10000
```

## Step 2: Configure Keystore Credentials

Edit `android/gradle.properties` and uncomment/fill in the release keystore properties:

```properties
MYAPP_RELEASE_STORE_FILE=citypulse-release.keystore
MYAPP_RELEASE_KEY_ALIAS=citypulse-key
MYAPP_RELEASE_STORE_PASSWORD=your-keystore-password
MYAPP_RELEASE_KEY_PASSWORD=your-key-password
```

⚠️ **IMPORTANT**: 
- Never commit `gradle.properties` with real passwords to version control
- Keep your keystore file safe and backed up
- If you lose the keystore, you cannot update your app on Google Play

## Step 3: Build Release APK

**Option A: Using the build script**

```bash
cd android
./build-release.sh
```

**Option B: Using Gradle directly**

```bash
cd android
./gradlew assembleRelease
```

The APK will be generated at:
`android/app/build/outputs/apk/release/app-release.apk`

## Step 4: Build Release AAB (for Google Play)

**Option A: Using the build script**

The script will prompt you to build AAB after APK.

**Option B: Using Gradle directly**

```bash
cd android
./gradlew bundleRelease
```

The AAB will be generated at:
`android/app/build/outputs/bundle/release/app-release.aab`

## Step 5: Test the Release Build

Install and test the release APK:

```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

## Step 6: Upload to Google Play

1. Go to [Google Play Console](https://play.google.com/console)
2. Create a new app or select existing app
3. Upload the AAB file (`app-release.aab`)
4. Fill in app details and submit for review

## Troubleshooting

### Build fails with "keystore not found"
- Make sure you've generated the keystore using Step 1
- Verify the keystore file exists at `android/app/citypulse-release.keystore`

### Build uses debug signing
- Check that `gradle.properties` has the release keystore properties uncommented
- Verify the property names match exactly (case-sensitive)

### "Password was incorrect" error
- Double-check the passwords in `gradle.properties`
- Make sure there are no extra spaces or special characters

## Security Notes

- The release keystore is in `.gitignore` - it will not be committed
- Keep your keystore passwords secure
- Consider using environment variables or a secrets manager for production
- Back up your keystore file in a secure location

