#!/bin/bash
# Script to verify Android app icon files exist and have correct dimensions

echo "🔍 Verifying Android app icon files..."
echo ""

ICON_DIR="app/src/main/res"
REQUIRED_SIZES=(
  "mipmap-mdpi:48"
  "mipmap-hdpi:72"
  "mipmap-xhdpi:96"
  "mipmap-xxhdpi:144"
  "mipmap-xxxhdpi:192"
)

MISSING_FILES=0
WRONG_SIZE=0

for size_info in "${REQUIRED_SIZES[@]}"; do
  IFS=':' read -r folder expected_size <<< "$size_info"
  folder_path="$ICON_DIR/$folder"
  
  echo "📁 Checking $folder..."
  
  # Check square icon
  if [ -f "$folder_path/ic_launcher.png" ]; then
    echo "  ✅ ic_launcher.png exists"
    # Note: Actual size verification would require imagemagick or similar
  else
    echo "  ❌ ic_launcher.png MISSING"
    MISSING_FILES=$((MISSING_FILES + 1))
  fi
  
  # Check round icon
  if [ -f "$folder_path/ic_launcher_round.png" ]; then
    echo "  ✅ ic_launcher_round.png exists"
  else
    echo "  ❌ ic_launcher_round.png MISSING"
    MISSING_FILES=$((MISSING_FILES + 1))
  fi
  
  echo "  Expected size: ${expected_size}x${expected_size} px"
  echo ""
done

if [ $MISSING_FILES -eq 0 ]; then
  echo "✅ All icon files are present!"
  echo ""
  echo "📝 Next steps:"
  echo "   1. Ensure icons match the design (orange-to-red gradient with cityscape)"
  echo "   2. Verify icon sizes are correct for each density"
  echo "   3. Rebuild the app: cd android && ./gradlew clean && ./gradlew assembleDebug"
else
  echo "❌ Found $MISSING_FILES missing icon file(s)"
  echo ""
  echo "📝 Please add the missing icon files following the guide in UPDATE_APP_ICON.md"
fi

