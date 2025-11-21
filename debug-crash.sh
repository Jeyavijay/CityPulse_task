#!/bin/bash
# Script to capture crash logs when running the app

echo "🔍 Starting crash log capture..."
echo "📱 Make sure your device/emulator is connected"
echo ""
echo "Clearing logcat..."
adb logcat -c

echo ""
echo "🚀 Now run: npm run android"
echo "📋 Watching for errors..."
echo ""

# Capture logs with filters for React Native, errors, and crashes
adb logcat | grep -E "ReactNativeJS|AndroidRuntime|FATAL|ERROR|Exception|CityPulse|MainStore|Firebase" --color=always

