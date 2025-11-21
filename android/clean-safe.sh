#!/bin/bash
# Safe clean script that avoids CMake codegen errors

echo "Cleaning Android build (safe method)..."

# Remove build directories manually
rm -rf app/.cxx
rm -rf app/build
rm -rf build
rm -rf .gradle

# Clean without CMake tasks
./gradlew clean --exclude-task externalNativeBuildCleanDebug --exclude-task externalNativeBuildCleanRelease --exclude-task externalNativeBuildCleanDebugOptimized

echo "Clean completed successfully!"

