#!/bin/bash
# Script to generate a release keystore for CityPulse Android app

echo "🔐 Generating release keystore for CityPulse..."
echo ""
echo "You will be prompted to enter:"
echo "  - Keystore password (store this securely!)"
echo "  - Key password (can be same as keystore password)"
echo "  - Your name and organization details"
echo ""

KEYSTORE_PATH="app/citypulse-release.keystore"
KEY_ALIAS="citypulse-key"

# Check if keystore already exists
if [ -f "$KEYSTORE_PATH" ]; then
    echo "⚠️  Release keystore already exists at: $KEYSTORE_PATH"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Aborted. Using existing keystore."
        exit 0
    fi
    rm -f "$KEYSTORE_PATH"
fi

# Generate the keystore
keytool -genkeypair \
    -v \
    -storetype PKCS12 \
    -keystore "$KEYSTORE_PATH" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Release keystore generated successfully!"
    echo "📍 Location: $KEYSTORE_PATH"
    echo ""
    echo "⚠️  IMPORTANT:"
    echo "   1. Keep this keystore file safe and backed up!"
    echo "   2. You'll need it for all future app updates"
    echo "   3. If you lose it, you won't be able to update your app on Google Play"
    echo ""
    echo "📝 Next steps:"
    echo "   1. Add keystore credentials to android/gradle.properties (see instructions)"
    echo "   2. Update android/app/build.gradle to use release signing config"
    echo "   3. Build release APK: cd android && ./gradlew assembleRelease"
    echo "   4. Build release AAB: cd android && ./gradlew bundleRelease"
else
    echo "❌ Failed to generate keystore. Please check the errors above."
    exit 1
fi

