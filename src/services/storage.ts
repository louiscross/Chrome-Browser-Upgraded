import type { ExtensionSettings, QuickNote, Workspace } from '../types/index.ts';

export const DEFAULT_SETTINGS: ExtensionSettings = Object.freeze({
  theme: 'dark',
  defaultTabView: 'grid',
  autoCleanUrlOnCopy: true,
  cleanUrlMode: 'aggressive',
  cleanUrlShowToast: true,
  cleanUrlPreserveTimestamps: true,
  enableLinkPeek: true,
  linkPeekTriggerMode: 'shift-hold',
  linkPeekDefaultSize: 'compact',
  enableAutoDeclineCookies: true,
  enableAdBlocker: true,
  enableImageOcrTranslate: true,
  enableVideoController: true,
  enableSelectionToolkit: true,
  selectionShowSearch: true,
  selectionShowQuote: true,
  selectionShowSaveNote: true,
  selectionShowCopy: true,
  enableZenMode: false,
  zenModeSites: Object.freeze(['youtube.com', 'reddit.com', 'x.com', 'twitter.com']),
  autoHibernateInactiveMinutes: 30,
  enableShortcutCommandPalette: true,
  enableShortcutSidePanel: true,
  enableShortcutCleanUrl: true,
  enableShortcutMarkdownLink: true,
  enableShortcutSearchSelected: true,
  shortcutKeyCommandPalette: 'K',
  shortcutKeySidePanel: 'S',
  shortcutKeyCleanUrl: 'C',
  shortcutKeyMarkdownLink: 'M',
  shortcutKeySearchSelected: 'G',
  arcAccentColor: '#c084fc',
  customBgMode: 'dark',
});

// Memory fallback store for non-extension / testing runtime
const memoryStore = new Map<string, unknown>();

/**
 * Safe wrapper for chrome.storage.local with test fallbacks
 */
export async function getStorageItem<T>(key: string, defaultValue: T): Promise<T> {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        if (chrome.runtime.lastError || result[key] === undefined) {
          resolve(defaultValue);
        } else {
          resolve(result[key] as T);
        }
      });
    });
  }

  const inMem = memoryStore.get(key);
  return inMem !== undefined ? (inMem as T) : defaultValue;
}

/**
 * Safe setter for chrome.storage.local
 */
export async function setStorageItem<T>(key: string, value: T): Promise<void> {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ [key]: value }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  }

  memoryStore.set(key, value);
}

/**
 * High-level typed getters and setters
 */
export async function getWorkspaces(): Promise<readonly Workspace[]> {
  return getStorageItem<readonly Workspace[]>('workspaces', Object.freeze([]));
}

export async function saveWorkspaces(workspaces: readonly Workspace[]): Promise<void> {
  return setStorageItem('workspaces', Object.freeze([...workspaces]));
}

export async function getNotes(): Promise<readonly QuickNote[]> {
  return getStorageItem<readonly QuickNote[]>('notes', Object.freeze([]));
}

export async function saveNotes(notes: readonly QuickNote[]): Promise<void> {
  return setStorageItem('notes', Object.freeze([...notes]));
}

export async function getSettings(): Promise<ExtensionSettings> {
  const current = await getStorageItem<Partial<ExtensionSettings>>('settings', {});
  return Object.freeze({
    ...DEFAULT_SETTINGS,
    ...current,
  });
}

export async function saveSettings(settings: Partial<ExtensionSettings>): Promise<ExtensionSettings> {
  const current = await getSettings();
  const updated: ExtensionSettings = Object.freeze({
    ...current,
    ...settings,
  });
  await setStorageItem('settings', updated);
  return updated;
}
