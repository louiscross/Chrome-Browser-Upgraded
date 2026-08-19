export interface KeyCombinationEvent {
  readonly key?: string;
  readonly code?: string;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
  readonly altKey?: boolean;
}

/**
 * Checks if the event key or code matches the expected letter (case-insensitive)
 */
export function isKeyMatch(e: KeyCombinationEvent, expectedKey: string): boolean {
  if (!expectedKey) return false;
  const exp = expectedKey.toLowerCase();
  const k = e.key?.toLowerCase();
  const c = e.code?.toLowerCase();
  return k === exp || c === `key${exp}` || c === `digit${exp}`;
}

/**
 * Detects if the key combination matches Command Palette Spotlight:
 * - Ctrl + [Key] / Cmd + [Key]
 * - Ctrl + Shift + [Key] / Cmd + Shift + [Key]
 */
export function isCommandPaletteShortcut(e: KeyCombinationEvent, targetKey: string = 'K'): boolean {
  const isMatch = isKeyMatch(e, targetKey);
  const hasModifier = Boolean(e.ctrlKey || e.metaKey);
  const notAlt = !e.altKey;
  return isMatch && hasModifier && notAlt;
}

/**
 * Detects if the key combination matches Side Panel Toggle:
 * - Alt + [Key]
 * - Alt + Shift + [Key]
 * - Ctrl + Shift + [Key] / Cmd + Shift + [Key]
 */
export function isSidePanelToggleShortcut(e: KeyCombinationEvent, targetKey: string = 'S'): boolean {
  const isMatch = isKeyMatch(e, targetKey);
  const isAltKey = Boolean(e.altKey) && !e.ctrlKey && !e.metaKey && isMatch;
  const isCtrlShiftKey = Boolean(e.ctrlKey || e.metaKey) && Boolean(e.shiftKey) && isMatch;
  return isAltKey || isCtrlShiftKey;
}

/**
 * Detects if the key combination matches Clean URL Copy:
 * - Alt + [Key]
 * - Alt + Shift + [Key]
 */
export function isCleanUrlShortcut(e: KeyCombinationEvent, targetKey: string = 'C'): boolean {
  const isMatch = isKeyMatch(e, targetKey);
  return Boolean(e.altKey) && !e.ctrlKey && !e.metaKey && isMatch;
}

/**
 * Detects if the key combination matches Markdown Link Copy:
 * - Alt + [Key]
 * - Alt + Shift + [Key]
 */
export function isMarkdownLinkShortcut(e: KeyCombinationEvent, targetKey: string = 'M'): boolean {
  const isMatch = isKeyMatch(e, targetKey);
  return Boolean(e.altKey) && !e.ctrlKey && !e.metaKey && isMatch;
}

/**
 * Detects if the key combination matches Search Selected Text on Google:
 * - Alt + [Key]
 * - Alt + Shift + [Key]
 */
export function isSearchSelectedShortcut(e: KeyCombinationEvent, targetKey: string = 'G'): boolean {
  const isMatch = isKeyMatch(e, targetKey);
  return Boolean(e.altKey) && !e.ctrlKey && !e.metaKey && isMatch;
}
