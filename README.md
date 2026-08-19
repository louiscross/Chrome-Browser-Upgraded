# Browser Upgraded

A lightweight, modular Manifest V3 extension providing a multi-row tab matrix, workspace manager, spotlight command palette, and browser productivity tools.

---

## Features & Shortcuts

### Side Panel Tab Hub & Workspaces
- **Toolbar Launch**: Click the extension icon on the toolbar to open the Side Panel.
- **Shortcut**: `Alt+S` (configurable) or `Ctrl+Shift+S`.
- **Layouts**: View tabs in multi-row cards, vertical lists, domain clusters, or grouped by window and application.
- **Workspaces**: Save tab sessions per workspace (e.g. Work, Research, Personal) and restore them with one click.
- **Tab Hibernation**: Discard background tabs to recover system RAM.
- **Scratchpad Notes**: Local notes and web highlight capture with live word and character counters.

### Spotlight Command Palette (`Ctrl+K` / `Cmd+K`)
- **Tab Search**: Fuzzy search active tabs across all open windows and applications.
- **Web Search & Navigation**: Quick search and direct URL suggestions.
- **Actions**: Copy Clean URL, Copy Page as Markdown, Hibernate Inactive Tabs.

### Fast Link Preview
- **In-Page Previews**: Preview links without leaving the current tab using Hold Shift, Toggle Shift, or Hover mode.
- **Size Profiles**: Choose between Compact, Medium, or Expanded viewports.
- **Quick Actions**: Copy Clean URL, Copy Markdown Citation, or Open in New Tab.

### Auto-Decline Cookie Banners
- Automatically detects and declines cookie consent dialogs across major consent management platforms (OneTrust, Cookiebot, TrustArc, Klaro, and standard GDPR/CCPA banners).

### Clean URL Auto-Stripper (`Alt+C`)
- Removes tracking tokens (`utm_*`, `fbclid`, `gclid`, `si`, `ref`, etc.) and canonicalizes marketplace URLs.
- Automatically strips tracking parameters upon copying links with configurable timestamp preservation.

### Video Speed and Audio Booster Controls
- Floating overlay on HTML5 videos with playback speed controls (0.5x to 4.0x), up to 300% audio gain boost, and Picture-in-Picture support.

### Floating Selection Toolkit
- Highlight text on any page for a contextual toolbar: Search Web (`Alt+G`), Copy Markdown Quote, Save Note to Scratchpad, and Copy Raw Text.
- Individual buttons can be enabled or disabled in Settings.

### Appearance & Themes
- **Midnight Dark**: High-contrast dark surface palette.
- **Crisp Light**: Clean bright surface layout.
- **OLED Black**: Pure black theme for OLED displays.
- **Custom**: Configurable accent palette with selectable background surface tone (Dark, Light, or OLED).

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

## Installation

1. Navigate to `chrome://extensions` in your browser.
2. Enable **Developer mode** via the top-right toggle.
3. Click **Load unpacked** and select the `dist/` directory.
