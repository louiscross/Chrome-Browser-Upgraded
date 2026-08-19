# 🚀 Browser Upgraded

**Browser Upgraded** is a high-performance, modular Manifest V3 browser extension providing a modern browser overhaul, multi-row tab matrix, workspace manager, spotlight command palette, and comprehensive productivity suite.

---

## ✨ Core Features & Hotkeys

### 1. 🗂️ Side Panel Tab Hub & Workspaces
* **1-Click Toolbar Launch**: Click the **Browser Upgraded** icon on your toolbar to open the Side Panel.
* **Global Shortcut**: **`Alt+S`** (customizable letter) or **`Ctrl+Shift+S`**.
* **Multi-Row & Matrix Layouts**: View tabs in customizable multi-row cards, vertical lists, domain clusters, or grouped by window/app.
* **Workspaces & Sessions**: Snapshot tabs per project (*Research*, *Dev*, *Shopping*) and restore them with one click.
* **RAM Optimizer & Tab Discarder**: Hibernate inactive background tabs to free up system memory.
* **Scratchpad Notes**: Local notes and web highlight capture with live word/char counters.

### 2. 🔍 Spotlight Command Palette (`Ctrl+K` / `Cmd+K`)
* **Instant Tab Switcher**: Fuzzy search active tabs across all open windows and applications.
* **Web Search & Direct Navigation**: Instant search and domain suggestions.
* **Quick Actions**: *Copy Clean URL*, *Copy Page as Markdown*, *Hibernate Inactive Tabs*.

### 3. 👁️ Fast Link Preview
* **Preview Without Leaving Page**: Trigger previews using **Hold Shift**, **Toggle Shift**, or **Always on Hover**.
* **Window Size Controls**: Choose between *Compact*, *Medium*, or *Expanded* default views.
* **1-Click Actions**: Includes Clean URL copy, Markdown citation, and Open in New Tab.

### 4. 🛡️ Auto-Decline Cookie Banners
* **Universal Consent Buster**: Automatically detects and rejects cookie consent popups across major CMPs (OneTrust, Cookiebot, TrustArc, Klaro, GDPR/CCPA).

### 5. 🔗 Clean URL Auto-Stripper (`Alt+C`)
* **70+ Tracking Tokens Stripped**: Removes UTM tags, Facebook, TikTok, YouTube tracking, and canonicalizes Amazon product URLs.
* **Automatic Copy Listener**: Strips tracking parameters on copy with optional timestamp preservation (`?t=1m30s`).

### 6. 🎬 Video Speed and Audio Booster Controls
* Floating HUD on HTML5 videos across the web:
  - Playback speeds from **0.5x to 4.0x**.
  - **300% Web Audio Gain Booster** for quiet streams.
  - One-click Picture-in-Picture (PiP).

### 7. 📝 Floating Selection Toolkit
* Highlight text on any page for an instant contextual toolbar:
  - **Search Web** (`Alt+G`).
  - **Markdown Quote**: Formats text as a blockquote with page citation.
  - **Save Note**: Direct save to Side Panel Scratchpad.
  - **Copy**: Plain text copy.
  - Fully customizable button toggles in Settings.

### 8. 🎨 Appearance & Themes
* **Midnight Dark**: Clean, high-contrast dark surface palette.
* **Crisp Light**: Clean, bright layout palette.
* **OLED Black**: Pure deep black for OLED displays.
* **Custom**: Customizable primary accent palette with **Secondary Background Tone** (Dark Surface, Light Surface, or Pure Black).

---

## 🛠️ Development & Building

```bash
# Install dependencies
npm install

# Run test suite
npm test

# Build production extension bundle
npm run build
```

---

## 📦 Load into Chrome

1. Navigate to:
   ```text
   chrome://extensions
   ```
2. Enable **Developer mode** (top right switch).
3. Click **Load unpacked** and select the `dist/` folder.
