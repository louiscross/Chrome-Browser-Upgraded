export type TabViewMode = 'grid' | 'vertical' | 'domain-cluster' | 'window-cluster';

export type WindowScope = 'current' | 'all';

export type AppTheme = 'dark' | 'light' | 'oled' | 'arc';

export interface WorkspaceTab {
  readonly id?: number;
  readonly windowId?: number;
  readonly title: string;
  readonly url: string;
  readonly favIconUrl?: string;
  readonly pinned?: boolean;
  readonly domain?: string;
}

export interface Workspace {
  readonly id: string;
  readonly name: string;
  readonly color: string;
  readonly icon?: string;
  readonly isMultiWindow?: boolean;
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly tabs: readonly WorkspaceTab[];
}

export type LinkPeekTriggerMode = 'shift-hold' | 'shift-toggle' | 'always-hover';

export type LinkPeekSize = 'compact' | 'medium' | 'large';

export type CleanUrlMode = 'standard' | 'aggressive';

export interface ExtensionSettings {
  readonly theme: AppTheme;
  readonly defaultTabView: TabViewMode;
  readonly autoCleanUrlOnCopy: boolean;
  readonly cleanUrlMode?: CleanUrlMode;
  readonly cleanUrlShowToast?: boolean;
  readonly cleanUrlPreserveTimestamps?: boolean;
  readonly enableLinkPeek: boolean;
  readonly linkPeekTriggerMode: LinkPeekTriggerMode;
  readonly linkPeekDefaultSize: LinkPeekSize;
  readonly enableAutoDeclineCookies: boolean;
  readonly enableAdBlocker?: boolean;
  readonly enableImageOcrTranslate?: boolean;
  readonly enableVideoController: boolean;
  readonly enableSelectionToolkit: boolean;
  readonly selectionShowSearch?: boolean;
  readonly selectionShowQuote?: boolean;
  readonly selectionShowSaveNote?: boolean;
  readonly selectionShowCopy?: boolean;
  readonly enableZenMode: boolean;
  readonly zenModeSites: readonly string[];
  readonly autoHibernateInactiveMinutes: number; // 0 = disabled
  readonly enableShortcutCommandPalette: boolean;
  readonly enableShortcutSidePanel: boolean;
  readonly enableShortcutCleanUrl: boolean;
  readonly enableShortcutMarkdownLink: boolean;
  readonly enableShortcutSearchSelected: boolean;
  readonly shortcutKeyCommandPalette?: string;
  readonly shortcutKeySidePanel?: string;
  readonly shortcutKeyCleanUrl?: string;
  readonly shortcutKeyMarkdownLink?: string;
  readonly shortcutKeySearchSelected?: string;
  readonly arcAccentColor?: string;
  readonly customBgMode?: 'dark' | 'light' | 'oled';
}

export interface QuickNote {
  readonly id: string;
  readonly title: string;
  readonly content: string;
  readonly updatedAt: number;
  readonly tags: readonly string[];
}

export interface TabGroupCluster {
  readonly domain: string;
  readonly count: number;
  readonly tabs: readonly chrome.tabs.Tab[];
  readonly favIconUrl?: string;
}

export interface WindowCluster {
  readonly windowId: number;
  readonly title: string;
  readonly isCurrent: boolean;
  readonly count: number;
  readonly type?: string;
  readonly tabs: readonly chrome.tabs.Tab[];
}

export interface CommandAction {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly category: 'tabs' | 'navigation' | 'tools' | 'workspace' | 'settings';
  readonly shortcut?: string;
  readonly iconName: string;
  readonly execute: () => Promise<void> | void;
}
