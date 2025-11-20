#!/bin/bash

# Script to create a ZIP file for Chrome Web Store submission
# Excludes unnecessary files and folders

echo "Creating ZIP file for Chrome Web Store submission..."

# Create icons directory if it doesn't exist (you'll need to add icons)
mkdir -p icons

# Create ZIP file excluding unnecessary files
zip -r intelliassist-store.zip . \
  -x "*.git*" \
  -x "*node_modules*" \
  -x "*gemini*" \
  -x "*.md" \
  -x "*.zip" \
  -x "*.sh" \
  -x ".DS_Store" \
  -x "*.swp" \
  -x ".vscode/*" \
  -x ".idea/*" \
  -x "notes.md" \
  -x "PUBLISHING_GUIDE.md" \
  -x "STORE_LISTING.md" \
  -x ".zipignore" \
  -x "create-zip.sh"

echo "✅ Created intelliassist-store.zip"
echo ""
echo "⚠️  IMPORTANT: Make sure you have created the icon files:"
echo "   - icons/icon16.png"
echo "   - icons/icon48.png"
echo "   - icons/icon128.png"
echo ""
echo "You can now upload intelliassist-store.zip to Chrome Web Store"

