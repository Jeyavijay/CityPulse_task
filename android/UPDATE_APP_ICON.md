# Android App Icon Update Guide

This guide will help you update the CityPulse app icon for Android.

## Icon Requirements

Android requires app icons in multiple sizes for different screen densities:

| Density | Folder | Size (px) | Round Icon Size (px) |
|---------|--------|-----------|---------------------|
| MDPI | `mipmap-mdpi` | 48x48 | 48x48 |
| HDPI | `mipmap-hdpi` | 72x72 | 72x72 |
| XHDPI | `mipmap-xhdpi` | 96x96 | 96x96 |
| XXHDPI | `mipmap-xxhdpi` | 144x144 | 144x144 |
| XXXHDPI | `mipmap-xxxhdpi` | 192x192 | 192x192 |

## Option 1: Using Online Icon Generator (Recommended)

1. **Prepare your source icon:**
   - Create a high-resolution icon (1024x1024 px recommended)
   - Use PNG format with transparency
   - Design should match the app icon: Orange-to-red gradient background with white cityscape and pulse line

2. **Generate icons using an online tool:**
   - Visit: https://icon.kitchen/ or https://www.appicon.co/
   - Upload your 1024x1024 source icon
   - Select "Android" platform
   - Download the generated icons

3. **Replace the icons:**
   - Extract the downloaded zip file
   - Copy the icons to the respective folders:
     - `android/app/src/main/res/mipmap-mdpi/`
     - `android/app/src/main/res/mipmap-hdpi/`
     - `android/app/src/main/res/mipmap-xhdpi/`
     - `android/app/src/main/res/mipmap-xxhdpi/`
     - `android/app/src/main/res/mipmap-xxxhdpi/`
   - Replace both `ic_launcher.png` and `ic_launcher_round.png` in each folder

## Option 2: Using Android Asset Studio (Android Studio)

1. Open Android Studio
2. Right-click on `android/app/src/main/res` folder
3. Select **New > Image Asset**
4. Choose **Launcher Icons (Adaptive and Legacy)**
5. Upload your source icon (1024x1024)
6. Configure:
   - **Foreground Layer**: Your icon image
   - **Background Layer**: Solid color (use your gradient color: #FF6B35)
   - **Legacy Icon**: Enable to generate all sizes
7. Click **Next** and **Finish**
8. Android Studio will automatically generate and place all required icon sizes

## Option 3: Manual Creation (Using Image Editing Software)

If you have Photoshop, GIMP, or similar software:

1. Create your icon design at 1024x1024 px
2. Export/resize to each required size:
   - 48x48 → `mipmap-mdpi/ic_launcher.png`
   - 72x72 → `mipmap-hdpi/ic_launcher.png`
   - 96x96 → `mipmap-xhdpi/ic_launcher.png`
   - 144x144 → `mipmap-xxhdpi/ic_launcher.png`
   - 192x192 → `mipmap-xxxhdpi/ic_launcher.png`
3. For round icons, create circular versions of the same sizes
4. Save as PNG with transparency

## Icon Design Guidelines

Based on your app icon design:
- **Background**: Orange-to-red gradient (#FF6B35 → #E63946)
- **Foreground**: White cityscape with pulse line
- **Text**: "CITY PULSE" in white, clean sans-serif font
- **Shape**: Rounded square (squircle) with appropriate padding
- **Transparency**: Use transparent background for proper rendering

## File Structure

After updating, your icon files should be organized like this:

```
android/app/src/main/res/
├── mipmap-mdpi/
│   ├── ic_launcher.png (48x48)
│   └── ic_launcher_round.png (48x48)
├── mipmap-hdpi/
│   ├── ic_launcher.png (72x72)
│   └── ic_launcher_round.png (72x72)
├── mipmap-xhdpi/
│   ├── ic_launcher.png (96x96)
│   └── ic_launcher_round.png (96x96)
├── mipmap-xxhdpi/
│   ├── ic_launcher.png (144x144)
│   └── ic_launcher_round.png (144x144)
└── mipmap-xxxhdpi/
    ├── ic_launcher.png (192x192)
    └── ic_launcher_round.png (192x192)
```

## Testing the Icon

After replacing the icons:

1. **Clean the build:**
   ```bash
   cd android
   ./gradlew clean
   ```

2. **Rebuild the app:**
   ```bash
   ./gradlew assembleDebug
   ```

3. **Install and test:**
   ```bash
   adb install app/build/outputs/apk/debug/app-debug.apk
   ```

4. Check the app icon on your device's home screen and app drawer

## Troubleshooting

- **Icon not updating**: Clear app data and reinstall, or uninstall completely first
- **Icon looks blurry**: Ensure you're using the correct size for each density folder
- **Round icon not showing**: Some Android versions use adaptive icons - ensure both square and round versions are provided
- **Build errors**: Verify all icon files are valid PNG images and properly named

## Notes

- The `ic_launcher.png` is the square/adaptive icon
- The `ic_launcher_round.png` is used for devices that support round icons
- Modern Android (API 26+) uses adaptive icons, but legacy icons are still needed for compatibility
- Always test on multiple devices with different screen densities

