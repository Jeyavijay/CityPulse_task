#!/bin/bash
# Script to organize screenshots by renaming them to expected names
# Run this script and then manually verify which screenshot is which

cd "$(dirname "$0")"

echo "📸 Organizing screenshots..."
echo ""
echo "Current screenshots (in chronological order):"
ls -1t "Simulator Screenshot"*.png 2>/dev/null | nl

echo ""
echo "Please identify which screenshot corresponds to which screen:"
echo "1. splash.png - Splash screen"
echo "2. login.png - Login screen"
echo "3. signup.png - Signup screen"
echo "4. home.png - Home screen with event search"
echo "5. event-details.png - Event details screen with map"
echo "6. profile.png - Profile screen with settings"
echo "7. event-card.png - Event card component"
echo ""
echo "To rename manually, use:"
echo "  mv 'Simulator Screenshot - iPhone 17 Pro - 2025-11-21 at XX.XX.XX.png' splash.png"
echo ""
echo "Or use the automatic mapping below (based on chronological order):"

# Get screenshots in chronological order
SCREENSHOTS=($(ls -1t "Simulator Screenshot"*.png 2>/dev/null))

if [ ${#SCREENSHOTS[@]} -ge 7 ]; then
  echo ""
  echo "Auto-renaming first 7 screenshots (you can adjust if needed):"
  
  # Map to expected names (adjust indices if needed)
  EXPECTED_NAMES=("splash.png" "login.png" "signup.png" "home.png" "event-details.png" "profile.png" "event-card.png")
  
  for i in {0..6}; do
    if [ -f "${SCREENSHOTS[$i]}" ]; then
      NEW_NAME="${EXPECTED_NAMES[$i]}"
      if [ ! -f "$NEW_NAME" ]; then
        echo "  ${SCREENSHOTS[$i]} -> $NEW_NAME"
        mv "${SCREENSHOTS[$i]}" "$NEW_NAME"
      else
        echo "  ⚠️  $NEW_NAME already exists, skipping ${SCREENSHOTS[$i]}"
      fi
    fi
  done
  
  echo ""
  echo "✅ Screenshots organized!"
  echo "📝 Remaining screenshots:"
  ls -1 "Simulator Screenshot"*.png 2>/dev/null | wc -l | xargs echo "   Count:"
else
  echo "⚠️  Not enough screenshots found. Need at least 7."
fi

