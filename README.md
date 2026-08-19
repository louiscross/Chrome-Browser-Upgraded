# Browser Upgraded

A lightweight, modular Manifest V3 extension providing a multi-row tab matrix, workspace manager, spotlight command palette, and browser productivity tools.

---

## Tab Hub & Window Management

![Tab Hub Side Panel - Active Window](docs/images/sidepanel-active-tabs.png)

### Side Panel Tab Hub & Workspaces
- **Toolbar Launch**: Click the extension icon on the toolbar to open the Side Panel.
- **Shortcut**: `Alt+S` (configurable) or `Ctrl+Shift+S`.
- **Multi-Row Matrix Layouts**: View tabs in customizable multi-row cards, vertical lists, domain clusters, or grouped by window and application.
- **Tab Hibernation**: Discard inactive background tabs to instantly free system memory.
- **Workspaces**: Save tab sessions per workspace (e.g., Work, Research, Personal) and restore them with one click.
- **Scratchpad Notes**: Local notes and web highlight capture with live word and character counters.

![Tab Hub Side Panel - All Windows & Apps](docs/images/sidepanel-all-windows.png)

### Cross-Window Tab Clustering
- View and manage tabs across multiple browser windows in a single unified side panel.
- Focus specific windows directly or merge tabs across windows.
- Quick search filters across all active tabs, windows, and apps simultaneously.

---

## Fast Link Preview

![Fast Link Preview Modal](docs/images/fast-link-preview.png)

### In-Page Link Previews
- **Instant Previews**: Hover over or click any link with `Shift` to preview the page without leaving your current tab.
- **Configurable Trigger Modes**: Choose between Hold Shift, Toggle Shift, or Always on Hover.
- **Viewport Profiles**: Choose between Compact, Medium, or Expanded preview sizes.
- **Quick Action Bar**: Includes 1-click Clean URL Copy, Markdown Citation Copy, Fullscreen toggle, and Open in New Tab.

---

## Modular Quality of Life Tools

![Modular Quality of Life Tools](docs/images/settings-tools.png)

### Included Tools
- **Clean URL Auto-Stripper (`Alt+C`)**: Strips tracking parameters (`utm_*`, `fbclid`, `gclid`, `si`, `ref`, etc.) and canonicalizes marketplace URLs. Automatically cleans links on copy with configurable timestamp preservation.
- **Auto-Decline Cookie Banners**: Automatically detects and rejects cookie consent popups across major consent platforms (OneTrust, Cookiebot, TrustArc, Klaro, and standard GDPR/CCPA dialogs).
- **Fast Link Preview**: In-page link previews without leaving the active tab. Supports Hold Shift, Toggle Shift, and Hover trigger modes.
- **AdBlocker**: Built-in native blocking for intrusive video ads, banners, and analytics tracking scripts.
- **Highlight, Copy, and Translate Text from Image**: On-screen OCR lens to extract, copy, and translate text from any image or video frame.
- **Video Speed and Audio Booster Controls**: Floating HUD on HTML5 videos with playback speed controls (0.5x to 4.0x), up to 300% audio gain booster, and Picture-in-Picture support.
- **Floating Selection Toolkit**: Contextual toolbar on highlighted text with Web Search (`Alt+G`), Markdown Quote with citation link, direct save to Side Panel Notes, and Plain Text Copy.
- **Zen Focus Mode**: Distraction blocker that dims algorithmic recommendation feeds on YouTube, Reddit, and X.

---

## Appearance & Themes

![Appearance and Theme Customization](docs/images/settings-theme.png)

### Theme Profiles
- **Midnight Dark**: High-contrast dark surface palette.
- **Crisp Light**: Clean bright surface layout.
- **OLED Black**: Pure black theme for OLED displays.
- **Custom Palette**: Configurable accent colors with selectable **Secondary Background Tone** (Dark Surface, Light Surface, or Pure Black).

---

## Keyboard Shortcuts & Hotkeys

![Keyboard Shortcuts & Hotkeys](docs/images/settings-shortcuts.png)

### Configurable Keybindings
- **Command Palette Spotlight**: `Ctrl + [Key]` (Default: `K`) — Fuzzy search active tabs, bookmarks, and web navigation.
- **Toggle Tab Hub Side Panel**: `Alt + [Key]` (Default: `S`) — Open or close the side panel tab manager.
- **Copy Clean URL**: `Alt + [Key]` (Default: `C`) — Strip tracking parameters from active URL and copy to clipboard.
- **Copy Page as Markdown Link**: `Alt + [Key]` (Default: `M`) — Copy active page as `[Title](Clean_URL)`.
- **Search Highlighted Text on the Web**: `Alt + [Key]` (Default: `G`) — Highlight text on any page and trigger an instant web search.

All shortcuts can be toggled on/off independently and mapped to any letter key (`A-Z`, `0-9`).

---

## Development

```bash
# Install dependencies
npm install

# Run unit tests
npm test

# Build production bundle
npm run build
```

---

## Installation & Chrome Extensions Page

To install or manage the extension locally in your browser:

1. Open a new tab in Google Chrome and type the following address into your URL bar:
   ```text
   chrome://extensions
   ```
   *(Or click the three vertical dots menu in Chrome ➡️ Extensions ➡️ Manage Extensions).*
2. Enable the **Developer mode** toggle in the top-right corner.
3. Click the **Load unpacked** button in the top-left corner.
4. Select the `dist/` directory inside this project folder.
