#!/bin/bash
# Script to build Android release APK and AAB

echo "🏗️  Building Android Release..."
echo ""

cd "$(dirname "$0")"

# Check if release keystore exists
if [ ! -f "app/citypulse-release.keystore" ]; then
    echo "⚠️  Release keystore not found!"
    echo ""
    echo "To generate a release keystore, run:"
    echo "  cd android && ./generate-release-keystore.sh"
    echo ""
    echo "Then add credentials to android/gradle.properties"
    echo ""
    read -p "Continue with debug signing? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Aborted."
        exit 1
    fi
fi

# Check if gradle.properties has release config
if ! grep -q "MYAPP_RELEASE_STORE_FILE" gradle.properties || grep -q "^#.*MYAPP_RELEASE_STORE_FILE" gradle.properties; then
    echo "⚠️  Release keystore credentials not configured in gradle.properties"
    echo "   The build will use debug signing (not suitable for production)"
    echo ""
fi

echo "📦 Building Release APK..."
./gradlew assembleRelease --no-daemon

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Release APK built successfully!"
    echo "📍 Location: app/build/outputs/apk/release/app-release.apk"
    echo ""
    
    read -p "Also build AAB (Android App Bundle) for Google Play? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo ""
        echo "📦 Building Release AAB..."
        ./gradlew bundleRelease --no-daemon
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "✅ Release AAB built successfully!"
            echo "📍 Location: app/build/outputs/bundle/release/app-release.aab"
        fi
    fi
else
    echo ""
    echo "❌ Build failed. Please check the errors above."
    exit 1
fi

echo ""
echo "📱 Build complete!"
echo ""
echo "Next steps:"
echo "  - Test the APK on a device: adb install app/build/outputs/apk/release/app-release.apk"
echo "  - Upload AAB to Google Play Console for distribution"

