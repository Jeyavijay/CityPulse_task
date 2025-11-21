# Builds Directory

This directory contains release builds of the CityPulse app.

## Structure

```
builds/
├── android/
│   └── app-release.apk    # Latest release APK
└── README.md              # This file
```

## Build Information

- **Latest Version:** 1.0
- **Build Number:** 1
- **Package Name:** com.citypulse.uae.com
- **Min SDK:** 24 (Android 7.0)
- **Target SDK:** 36

## Installation

### Direct Install
1. Download the APK file
2. Enable "Install from Unknown Sources" on your Android device
3. Open the downloaded APK file
4. Follow the installation prompts

### Via Diawi
Visit: [https://i.diawi.com/ikpwMs](https://i.diawi.com/ikpwMs)

## Build Commands

To generate a new release build:

```bash
cd android
./build-release.sh
```

The APK will be generated at:
`android/app/build/outputs/apk/release/app-release.apk`

Copy it to this directory:
```bash
cp android/app/build/outputs/apk/release/app-release.apk builds/android/app-release.apk
```

## Security Note

⚠️ **Important:** The release APK is signed with a release keystore. Keep your keystore file and passwords secure. Never commit the keystore file to version control.

