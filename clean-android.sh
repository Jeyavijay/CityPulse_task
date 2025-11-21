#!/bin/bash
# Safe Android clean script for CityPulse

echo "🧹 Cleaning Android build..."

# Remove CMake and build directories manually to avoid codegen errors
rm -rf android/app/.cxx
rm -rf android/app/build
rm -rf android/build
rm -rf android/.gradle

# Clean Gradle without CMake tasks
cd android
./gradlew clean --exclude-task externalNativeBuildCleanDebug --exclude-task externalNativeBuildCleanRelease --exclude-task externalNativeBuildCleanDebugOptimized --no-daemon

cd ..

echo "✅ Android clean completed successfully!"
echo "💡 To rebuild, run: npm run android"
