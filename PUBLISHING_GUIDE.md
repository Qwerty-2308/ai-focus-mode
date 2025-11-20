# Chrome Web Store Publishing Guide

## Prerequisites Checklist

### 1. **Developer Account Setup**
- [ ] Create a Chrome Web Store Developer account ($5 one-time fee)
  - Go to: https://chrome.google.com/webstore/devconsole
  - Sign in with your Google account
  - Pay the $5 registration fee

### 2. **Required Manifest Fields** ✅
Your manifest needs these fields (we'll update it):
- [x] `manifest_version` (you have v3 ✅)
- [x] `name` (you have "IntelliAssist" ✅)
- [x] `version` (you have "1.0" ✅)
- [ ] `icons` (MISSING - need to add)
- [ ] `author` or `author` field (RECOMMENDED)
- [ ] `homepage_url` (OPTIONAL but recommended)

### 3. **Required Assets**

#### Icons (REQUIRED)
You need to create these icon sizes:
- [ ] **16x16** - Toolbar icon
- [ ] **48x48** - Extension management page
- [ ] **128x128** - Chrome Web Store listing (REQUIRED)

**Tools to create icons:**
- Use Figma, Canva, or any image editor
- Export as PNG format
- Create a simple icon representing "focus" or "AI" theme

#### Store Listing Assets (REQUIRED)
- [ ] **Screenshots** (at least 1, up to 5)
  - Minimum: 1280x800 or 640x400 pixels
  - Show your extension in action
  - Recommended: Show popup, blocked page, settings
  
- [ ] **Promotional Images** (OPTIONAL but recommended)
  - Small promotional tile: 440x280
  - Large promotional tile: 920x680
  - Marquee promotional tile: 1400x560

- [ ] **Store Listing Description**
  - Short description: 132 characters max
  - Detailed description: Up to 16,000 characters
  - Should explain features, benefits, how it works

### 4. **Privacy & Security**

- [ ] **Privacy Policy** (REQUIRED if you collect any data)
  - Since you use `storage` permission, you should have one
  - Host it on a website (GitHub Pages, Netlify, etc.)
  - Must be publicly accessible URL
  
- [ ] **Single Purpose Policy**
  - Your extension should have a single, clear purpose ✅
  - "AI-powered site blocking for focus" is clear ✅

- [ ] **Permissions Justification**
  - Document why you need each permission:
    - `storage`: To save blocked sites and settings ✅
    - `declarativeNetRequest`: For blocking sites ✅
    - `webNavigation`: To intercept navigation ✅
    - `tabs`: To open new tabs and manage tabs ✅
    - `<all_urls>`: To check and block any website ✅

### 5. **Content & Code Quality**

- [ ] **Test thoroughly**
  - Test on different websites
  - Test blocking functionality
  - Test popup opening in new tab
  - Test all features work correctly

- [ ] **Remove debug code**
  - Remove any `console.log` statements (or keep minimal)
  - Remove test/debug code

- [ ] **Error handling**
  - Make sure errors are handled gracefully ✅

### 6. **Store Listing Information**

Prepare these before submission:

#### Short Description (132 chars max)
Example:
```
AI-powered focus mode that blocks distracting websites and helps you stay productive. Customizable blocking with smart AI detection.
```

#### Detailed Description
Should include:
- What the extension does
- Key features
- How to use it
- Benefits

#### Category
Choose: **Productivity**

#### Language
- Primary: English
- Add more if you support them

### 7. **Submission Process**

1. **Package your extension**
   - Create a ZIP file with all extension files
   - Exclude: `node_modules`, `.git`, `gemini/` folder (if not needed)
   - Include: manifest.json, all HTML/JS/CSS files, icons

2. **Upload to Chrome Web Store**
   - Go to Chrome Web Store Developer Dashboard
   - Click "New Item"
   - Upload your ZIP file
   - Fill in store listing details
   - Upload screenshots and icons
   - Add privacy policy URL
   - Submit for review

3. **Review Process**
   - Usually takes 1-3 business days
   - Google will check:
     - Code quality
     - Permissions usage
     - Privacy policy
     - Single purpose compliance
     - Store listing quality

### 8. **Common Rejection Reasons**

Avoid these:
- ❌ Missing privacy policy when using storage
- ❌ Vague or misleading descriptions
- ❌ Poor quality screenshots
- ❌ Missing required icons
- ❌ Requesting unnecessary permissions
- ❌ Not following single purpose policy
- ❌ Broken functionality

### 9. **Post-Publication**

- [ ] Monitor reviews and ratings
- [ ] Respond to user feedback
- [ ] Fix bugs and release updates
- [ ] Update store listing based on feedback

## Quick Start Checklist

1. ✅ Update manifest.json with icons
2. ✅ Create icon files (16x16, 48x48, 128x128)
3. ✅ Create screenshots (at least 1)
4. ✅ Write privacy policy and host it
5. ✅ Write store listing description
6. ✅ Test extension thoroughly
7. ✅ Create ZIP file (exclude unnecessary files)
8. ✅ Submit to Chrome Web Store
9. ✅ Wait for review (1-3 days)

## Resources

- [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
- [Chrome Web Store Developer Documentation](https://developer.chrome.com/docs/webstore/)
- [Manifest V3 Documentation](https://developer.chrome.com/docs/extensions/mv3/)
- [Privacy Policy Generator](https://www.freeprivacypolicy.com/)

