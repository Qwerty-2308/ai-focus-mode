# Quick Publishing Checklist

## ✅ Pre-Submission Checklist

### 1. Required Files & Assets
- [ ] **Icons created** (16x16, 48x48, 128x128 PNG files)
  - Place in `icons/` folder
  - Name: `icon16.png`, `icon48.png`, `icon128.png`
  
- [ ] **Screenshots created** (at least 1, recommended 3-5)
  - Minimum size: 1280x800 or 640x400
  - Show extension in action
  
- [ ] **Privacy Policy created and hosted**
  - Use `PRIVACY_POLICY.md` as template
  - Host on GitHub Pages, Netlify, or your website
  - Update email/contact info in privacy policy

### 2. Manifest.json
- [x] Icons field added ✅
- [x] All required fields present ✅
- [ ] Test extension loads correctly with new manifest

### 3. Code Quality
- [ ] Test all features work correctly
- [ ] Test on multiple websites
- [ ] Remove any debug console.logs (or keep minimal)
- [ ] Verify no errors in Chrome DevTools

### 4. Store Listing Content
- [ ] Short description written (132 chars max)
- [ ] Detailed description written
- [ ] Category selected: **Productivity**
- [ ] Language: English

### 5. Developer Account
- [ ] Chrome Web Store Developer account created
- [ ] $5 registration fee paid

## 📦 Packaging

- [ ] Run `./create-zip.sh` or manually create ZIP
- [ ] Verify ZIP contains:
  - manifest.json
  - All HTML/JS/CSS files
  - icons/ folder with all icon files
  - blocked.html
- [ ] Verify ZIP does NOT contain:
  - node_modules/
  - .git/
  - gemini/ folder
  - Documentation files (except privacy policy if needed)

## 🚀 Submission Steps

1. [ ] Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. [ ] Click "New Item"
3. [ ] Upload your ZIP file
4. [ ] Fill in store listing:
   - [ ] Short description
   - [ ] Detailed description
   - [ ] Category: Productivity
   - [ ] Upload screenshots
   - [ ] Upload promotional images (optional)
   - [ ] Privacy policy URL
   - [ ] Support URL (optional)
5. [ ] Review all information
6. [ ] Submit for review

## ⏳ After Submission

- [ ] Wait for review (typically 1-3 business days)
- [ ] Check email for any questions from Google
- [ ] Respond to any review feedback
- [ ] Once approved, extension will be live!

## 📝 Post-Publication

- [ ] Monitor user reviews
- [ ] Respond to user feedback
- [ ] Fix any reported bugs
- [ ] Plan future updates

---

## 🎨 Icon Creation Tips

If you need to create icons quickly:

1. **Use online tools:**
   - [Canva](https://www.canva.com) - Free design tool
   - [Figma](https://www.figma.com) - Free design tool
   - [Icon Generator](https://www.favicon-generator.org/)

2. **Design ideas:**
   - Focus/concentration symbol (eye, target, brain)
   - AI/tech symbol (circuit, sparkle, star)
   - Block/shield symbol
   - Simple, recognizable icon

3. **Export:**
   - Export as PNG
   - Create 128x128 first, then scale down
   - Keep it simple and clear at small sizes

---

## 🔗 Quick Links

- [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
- [Chrome Web Store Policies](https://developer.chrome.com/docs/webstore/program-policies/)
- [Manifest V3 Documentation](https://developer.chrome.com/docs/extensions/mv3/)

---

**Need Help?** Check `PUBLISHING_GUIDE.md` for detailed information.

