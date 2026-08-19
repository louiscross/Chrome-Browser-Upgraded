import React, { useState, useEffect } from 'react';
import {
  LayoutGrid,
  FolderKanban,
  Edit3,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { MultiRowTabMatrix } from './components/MultiRowTabMatrix.tsx';
import { WorkspaceHub } from './components/WorkspaceHub.tsx';
import { Scratchpad } from './components/Scratchpad.tsx';
import { SettingsModal } from './components/SettingsModal.tsx';
import {
  getSettings,
  saveSettings,
  getWorkspaces,
  saveWorkspaces,
  getNotes,
  saveNotes,
  DEFAULT_SETTINGS,
} from '../services/storage.ts';
import { estimateRamSavingsMB } from '../services/tabManager.ts';
import { isSidePanelToggleShortcut } from '../services/shortcutDetector.ts';
import type { ExtensionSettings, QuickNote, Workspace, WindowScope } from '../types/index.ts';

type NavigationTab = 'tabs' | 'workspaces' | 'scratchpad' | 'settings';

export const App: React.FC = () => {
  const [currentNav, setCurrentNav] = useState<NavigationTab>('tabs');
  const [windowScope, setWindowScope] = useState<WindowScope>('current');
  const [currentWindowId, setCurrentWindowId] = useState<number | undefined>(undefined);
  const [allTabs, setAllTabs] = useState<readonly chrome.tabs.Tab[]>([]);
  const [workspaces, setWorkspaces] = useState<readonly Workspace[]>([]);
  const [notes, setNotes] = useState<readonly QuickNote[]>([]);
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);

  const refreshTabs = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({}, (tabsList) => {
        if (!chrome.runtime.lastError && tabsList) {
          setAllTabs(Object.freeze(tabsList));
        }
      });
      chrome.windows?.getCurrent((win) => {
        if (win?.id) setCurrentWindowId(win.id);
      });
    }
  };

  // Close Side Panel handler
  const handleCloseSidePanel = () => {
    window.close();
  };

  // Load initial data, lifecycle tracking, and hotkeys
  useEffect(() => {
    getSettings().then(setSettings);
    getWorkspaces().then(setWorkspaces);
    getNotes().then(setNotes);

    refreshTabs();

    if (typeof chrome !== 'undefined') {
      let sidePanelPort: chrome.runtime.Port | null = null;

      chrome.windows?.getCurrent((win) => {
        if (win?.id) {
          setCurrentWindowId(win.id);
          try {
            sidePanelPort = chrome.runtime.connect({ name: `sidepanel-${win.id}` });
            sidePanelPort.onMessage.addListener((msg) => {
              if (msg?.type === 'CLOSE_SIDEPANEL') {
                window.close();
              }
            });
          } catch {}
        }
      });

      if (chrome.tabs) {
        chrome.tabs.onCreated.addListener(refreshTabs);
        chrome.tabs.onRemoved.addListener(refreshTabs);
        chrome.tabs.onUpdated.addListener(refreshTabs);
        chrome.tabs.onActivated.addListener(refreshTabs);
        chrome.windows?.onFocusChanged?.addListener(refreshTabs);
        chrome.windows?.onRemoved?.addListener(refreshTabs);
      }

      const messageListener = (msg: { type: string }) => {
        if (msg.type === 'CLOSE_SIDEPANEL') {
          window.close();
        }
      };
      chrome.runtime.onMessage.addListener(messageListener);

      // Keyboard shortcut inside Side Panel: Alt+[Key], Ctrl+Shift+[Key], or Escape closes side panel
      const handleKeyDown = (e: KeyboardEvent) => {
        if (isSidePanelToggleShortcut(e, settings?.shortcutKeySidePanel || 'S') || e.key === 'Escape') {
          e.preventDefault();
          window.close();
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        sidePanelPort?.disconnect();
        if (chrome.tabs) {
          chrome.tabs.onCreated.removeListener(refreshTabs);
          chrome.tabs.onRemoved.removeListener(refreshTabs);
          chrome.tabs.onUpdated.removeListener(refreshTabs);
          chrome.tabs.onActivated.removeListener(refreshTabs);
          chrome.windows?.onFocusChanged?.removeListener(refreshTabs);
          chrome.windows?.onRemoved?.removeListener(refreshTabs);
        }
        chrome.runtime.onMessage.removeListener(messageListener);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, []);

  // Filter tabs by active window or all windows
  const displayedTabs =
    windowScope === 'current' && currentWindowId !== undefined
      ? allTabs.filter((t) => t.windowId === currentWindowId)
      : allTabs;

  // Handlers for Tab & Window Actions
  const handleTabSelect = (tabId: number, windowId?: number) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.update(tabId, { active: true });
      if (windowId && chrome.windows) {
        chrome.windows.update(windowId, { focused: true });
      }
    }
  };

  const handleTabClose = (tabId: number) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.remove(tabId);
    }
  };

  const handleTabMuteToggle = (tabId: number, currentMuted: boolean) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.update(tabId, { muted: !currentMuted });
    }
  };

  const handleTabPinToggle = (tabId: number, currentPinned: boolean) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.update(tabId, { pinned: !currentPinned });
    }
  };

  const handleFocusWindow = (windowId: number) => {
    if (typeof chrome !== 'undefined' && chrome.windows) {
      chrome.windows.update(windowId, { focused: true });
    }
  };

  const handleMergeWindowTabs = (sourceWindowId: number) => {
    if (typeof chrome !== 'undefined' && chrome.tabs && currentWindowId) {
      const sourceTabs = allTabs.filter((t) => t.windowId === sourceWindowId && t.id);
      const tabIds = sourceTabs.map((t) => t.id!).filter(Boolean);
      if (tabIds.length > 0) {
        chrome.tabs.move(tabIds, { windowId: currentWindowId, index: -1 });
      }
    }
  };

  const handleHibernateTabs = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'HIBERNATE_INACTIVE_TABS' }, () => {
        refreshTabs();
      });
    }
  };

  const handleSaveSettings = async (updated: Partial<ExtensionSettings>) => {
    const next = await saveSettings(updated);
    setSettings(next);
  };

  const handleSaveWorkspace = async (workspace: Workspace) => {
    const next = [workspace, ...workspaces];
    await saveWorkspaces(next);
    setWorkspaces(next);
  };

  const handleDeleteWorkspace = async (id: string) => {
    const next = workspaces.filter((w) => w.id !== id);
    await saveWorkspaces(next);
    setWorkspaces(next);
  };

  const handleImportWorkspaces = async (imported: readonly Workspace[]) => {
    const next = [...imported, ...workspaces];
    await saveWorkspaces(next);
    setWorkspaces(next);
  };

  const handleSaveNotes = async (updatedNotes: readonly QuickNote[]) => {
    await saveNotes(updatedNotes);
    setNotes(updatedNotes);
  };

  const discardedCount = allTabs.filter((t) => t.discarded).length;
  const ramSavedMB = estimateRamSavingsMB(discardedCount);

  const isLightCustom = settings.theme === 'arc' && settings.customBgMode === 'light';
  const isOledCustom = settings.theme === 'arc' && settings.customBgMode === 'oled';
  const customAccent = settings.arcAccentColor || '#c084fc';

  const arcCustomStyle =
    settings.theme === 'arc'
      ? ({
          '--accent-color': customAccent,
          '--accent-hover': customAccent,
          '--accent-bg': `${customAccent}28`,
          '--accent-text': customAccent,
          '--chip-active-bg': customAccent,
          '--chip-active-text': isLightCustom ? '#ffffff' : '#181824',
          ...(isLightCustom
            ? {
                '--bg-primary': '#f1f3f4',
                '--bg-secondary': '#ffffff',
                '--bg-card': '#ffffff',
                '--bg-hover': 'rgba(0, 0, 0, 0.06)',
                '--bg-input': '#ffffff',
                '--text-primary': '#1f2937',
                '--text-muted': '#4b5563',
                '--text-dim': '#6b7280',
                '--border-color': '#cbd5e1',
                '--border-subtle': 'rgba(0, 0, 0, 0.1)',
              }
            : isOledCustom
            ? {
                '--bg-primary': '#000000',
                '--bg-secondary': '#0a0a0a',
                '--bg-card': '#141414',
                '--bg-hover': 'rgba(255, 255, 255, 0.12)',
                '--bg-input': '#000000',
                '--text-primary': '#ffffff',
                '--text-muted': '#d4d4d4',
                '--text-dim': '#a3a3a3',
                '--border-color': '#333333',
                '--border-subtle': 'rgba(255, 255, 255, 0.12)',
              }
            : {}),
        } as React.CSSProperties)
      : undefined;

  return (
    <div
      style={arcCustomStyle}
      className={`flex flex-col h-screen p-3 bg-chrome-bgPrimary text-chrome-textPrimary theme-${settings.theme} font-sans transition-colors duration-200`}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-chrome-border shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 bg-chrome-accentBg border border-chrome-border rounded-xl shrink-0">
            <Sparkles className="w-4 h-4 text-chrome-accent" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xs font-bold tracking-tight text-chrome-textPrimary truncate">Browser Upgraded</h1>
            <p className="text-[10px] text-chrome-textMuted font-mono truncate">
              {allTabs.length} tabs • {ramSavedMB > 0 ? `${ramSavedMB}MB RAM saved` : 'Peak speed'}
            </p>
          </div>
        </div>

        {/* Navigation Tabs and Close Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center bg-chrome-bgSecondary p-0.5 rounded-full border border-chrome-border">
            <button
              onClick={() => setCurrentNav('tabs')}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition ${
                currentNav === 'tabs'
                  ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm font-semibold'
                  : 'text-chrome-textMuted hover:text-chrome-textPrimary hover:bg-chrome-bgHover'
              }`}
              title="Tab Matrix"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Tabs</span>
            </button>

            <button
              onClick={() => setCurrentNav('workspaces')}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition ${
                currentNav === 'workspaces'
                  ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm font-semibold'
                  : 'text-chrome-textMuted hover:text-chrome-textPrimary hover:bg-chrome-bgHover'
              }`}
              title="Workspaces & Sessions"
            >
              <FolderKanban className="w-3.5 h-3.5" />
              <span>Spaces</span>
            </button>

            <button
              onClick={() => setCurrentNav('scratchpad')}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition ${
                currentNav === 'scratchpad'
                  ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm font-semibold'
                  : 'text-chrome-textMuted hover:text-chrome-textPrimary hover:bg-chrome-bgHover'
              }`}
              title="Markdown Notes & Highlights"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Notes</span>
            </button>

            <button
              onClick={() => setCurrentNav('settings')}
              className={`p-1.5 rounded-full text-xs font-medium transition ${
                currentNav === 'settings'
                  ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm'
                  : 'text-chrome-textMuted hover:text-chrome-textPrimary hover:bg-chrome-bgHover'
              }`}
              title="Settings & Shortcuts"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={handleCloseSidePanel}
            className="p-1.5 text-chrome-textMuted hover:text-chrome-textPrimary hover:bg-chrome-bgHover rounded-full border border-chrome-border transition"
            title="Close Side Panel (Alt+S or Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 pt-3">
        {currentNav === 'tabs' && (
          <MultiRowTabMatrix
            tabs={displayedTabs}
            currentWindowId={currentWindowId}
            windowScope={windowScope}
            totalAllTabsCount={allTabs.length}
            onScopeChange={setWindowScope}
            onTabSelect={handleTabSelect}
            onTabClose={handleTabClose}
            onTabMuteToggle={handleTabMuteToggle}
            onTabPinToggle={handleTabPinToggle}
            onHibernateTabs={handleHibernateTabs}
            onFocusWindow={handleFocusWindow}
            onMergeWindowTabs={handleMergeWindowTabs}
          />
        )}

        {currentNav === 'workspaces' && (
          <WorkspaceHub
            workspaces={workspaces}
            currentTabs={displayedTabs}
            onSaveWorkspace={handleSaveWorkspace}
            onDeleteWorkspace={handleDeleteWorkspace}
            onImportWorkspaces={handleImportWorkspaces}
          />
        )}

        {currentNav === 'scratchpad' && (
          <Scratchpad notes={notes} onSaveNotes={handleSaveNotes} />
        )}

        {currentNav === 'settings' && (
          <SettingsModal settings={settings} onSaveSettings={handleSaveSettings} />
        )}
      </div>
    </div>
  );
};
