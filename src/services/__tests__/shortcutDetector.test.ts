import { describe, it, expect } from 'vitest';
import {
  isCommandPaletteShortcut,
  isSidePanelToggleShortcut,
  isCleanUrlShortcut,
  isMarkdownLinkShortcut,
  isSearchSelectedShortcut,
} from '../shortcutDetector.ts';

describe('shortcutDetector', () => {
  describe('isCommandPaletteShortcut', () => {
    it('matches Ctrl+K on Windows/Linux', () => {
      expect(isCommandPaletteShortcut({ ctrlKey: true, key: 'k' })).toBe(true);
      expect(isCommandPaletteShortcut({ ctrlKey: true, key: 'K' })).toBe(true);
      expect(isCommandPaletteShortcut({ ctrlKey: true, code: 'KeyK' })).toBe(true);
    });

    it('matches Cmd+K on macOS', () => {
      expect(isCommandPaletteShortcut({ metaKey: true, key: 'k' })).toBe(true);
      expect(isCommandPaletteShortcut({ metaKey: true, code: 'KeyK' })).toBe(true);
    });

    it('matches Ctrl+Shift+K and Cmd+Shift+K', () => {
      expect(isCommandPaletteShortcut({ ctrlKey: true, shiftKey: true, key: 'k' })).toBe(true);
      expect(isCommandPaletteShortcut({ metaKey: true, shiftKey: true, key: 'k' })).toBe(true);
    });

    it('rejects unrelated key combinations', () => {
      expect(isCommandPaletteShortcut({ ctrlKey: true, key: 'j' })).toBe(false);
      expect(isCommandPaletteShortcut({ key: 'k' })).toBe(false);
      expect(isCommandPaletteShortcut({ altKey: true, key: 'k' })).toBe(false);
    });
  });

  describe('isSidePanelToggleShortcut', () => {
    it('matches Alt+S', () => {
      expect(isSidePanelToggleShortcut({ altKey: true, key: 's' })).toBe(true);
      expect(isSidePanelToggleShortcut({ altKey: true, key: 'S' })).toBe(true);
      expect(isSidePanelToggleShortcut({ altKey: true, code: 'KeyS' })).toBe(true);
    });

    it('matches Alt+Shift+S', () => {
      expect(isSidePanelToggleShortcut({ altKey: true, shiftKey: true, key: 's' })).toBe(true);
    });

    it('matches Ctrl+Shift+S and Cmd+Shift+S', () => {
      expect(isSidePanelToggleShortcut({ ctrlKey: true, shiftKey: true, key: 's' })).toBe(true);
      expect(isSidePanelToggleShortcut({ metaKey: true, shiftKey: true, key: 's' })).toBe(true);
    });

    it('rejects regular Ctrl+S (save page)', () => {
      expect(isSidePanelToggleShortcut({ ctrlKey: true, key: 's' })).toBe(false);
    });

    it('rejects unrelated key combinations', () => {
      expect(isSidePanelToggleShortcut({ key: 's' })).toBe(false);
      expect(isSidePanelToggleShortcut({ altKey: true, key: 'x' })).toBe(false);
    });
  });

  describe('isCleanUrlShortcut', () => {
    it('matches Alt+C and Alt+Shift+C', () => {
      expect(isCleanUrlShortcut({ altKey: true, key: 'c' })).toBe(true);
      expect(isCleanUrlShortcut({ altKey: true, code: 'KeyC' })).toBe(true);
      expect(isCleanUrlShortcut({ altKey: true, shiftKey: true, key: 'c' })).toBe(true);
    });

    it('rejects Ctrl+C (standard copy)', () => {
      expect(isCleanUrlShortcut({ ctrlKey: true, key: 'c' })).toBe(false);
    });
  });

  describe('isMarkdownLinkShortcut', () => {
    it('matches Alt+M and Alt+Shift+M', () => {
      expect(isMarkdownLinkShortcut({ altKey: true, key: 'm' })).toBe(true);
      expect(isMarkdownLinkShortcut({ altKey: true, code: 'KeyM' })).toBe(true);
      expect(isMarkdownLinkShortcut({ altKey: true, shiftKey: true, key: 'm' })).toBe(true);
    });

    it('rejects plain M or Ctrl+M', () => {
      expect(isMarkdownLinkShortcut({ key: 'm' })).toBe(false);
      expect(isMarkdownLinkShortcut({ ctrlKey: true, key: 'm' })).toBe(false);
    });
  });

  describe('custom key support', () => {
    it('supports custom keybinds for each shortcut', () => {
      // Command Palette bound to 'P'
      expect(isCommandPaletteShortcut({ ctrlKey: true, key: 'p' }, 'P')).toBe(true);
      expect(isCommandPaletteShortcut({ ctrlKey: true, key: 'k' }, 'P')).toBe(false);

      // Side Panel bound to 'B'
      expect(isSidePanelToggleShortcut({ altKey: true, key: 'b' }, 'B')).toBe(true);
      expect(isSidePanelToggleShortcut({ altKey: true, key: 's' }, 'B')).toBe(false);

      // Clean URL bound to 'U'
      expect(isCleanUrlShortcut({ altKey: true, key: 'u' }, 'U')).toBe(true);

      // Markdown Link bound to 'L'
      expect(isMarkdownLinkShortcut({ altKey: true, key: 'l' }, 'L')).toBe(true);

      // Search Selected bound to 'S'
      expect(isSearchSelectedShortcut({ altKey: true, key: 's' }, 'S')).toBe(true);
    });
  });
});
