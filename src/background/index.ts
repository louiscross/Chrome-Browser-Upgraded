import { cleanUrl } from '../services/urlCleaner.ts';
import { formatMarkdownLink } from '../services/markdownFormatter.ts';
import { getSettings } from '../services/storage.ts';

// Track active side panel connection ports by windowId with 100% disconnect guarantee
const activeSidePanelPorts = new Map<number, chrome.runtime.Port>();

/**
 * Configure declarativeNetRequest dynamic rules to strip X-Frame-Options and CSP
 * so Link Peek can preview ANY website inside an iframe without "Refused to Connect" errors.
 */
function setupFrameUnblockingRules() {
  if (typeof chrome !== 'undefined' && chrome.declarativeNetRequest) {
    chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [1001],
      addRules: [
        {
          id: 1001,
          priority: 1,
          action: {
            type: chrome.declarativeNetRequest.RuleActionType.MODIFY_HEADERS,
            responseHeaders: [
              {
                header: 'x-frame-options',
                operation: chrome.declarativeNetRequest.HeaderOperation.REMOVE,
              },
              {
                header: 'content-security-policy',
                operation: chrome.declarativeNetRequest.HeaderOperation.REMOVE,
              },
              {
                header: 'frame-options',
                operation: chrome.declarativeNetRequest.HeaderOperation.REMOVE,
              },
            ],
          },
          condition: {
            resourceTypes: [chrome.declarativeNetRequest.ResourceType.SUB_FRAME],
          },
        },
      ],
    }).catch(() => {});
  }
}

// Configure Side Panel behavior to open immediately when clicking the extension icon
function setupSidePanel() {
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
}

chrome.runtime.onInstalled.addListener(() => {
  setupSidePanel();
  setupFrameUnblockingRules();
});

chrome.runtime.onStartup.addListener(() => {
  setupSidePanel();
  setupFrameUnblockingRules();
});

setupSidePanel();
setupFrameUnblockingRules();

// Track side panel lifecycle via long-lived connection ports (auto-cleaned on side panel close/unmount)
if (typeof chrome !== 'undefined' && chrome.runtime?.onConnect) {
  chrome.runtime.onConnect.addListener((port) => {
    if (port.name.startsWith('sidepanel-')) {
      const windowId = parseInt(port.name.replace('sidepanel-', ''), 10);
      if (!isNaN(windowId)) {
        activeSidePanelPorts.set(windowId, port);

        port.onDisconnect.addListener(() => {
          activeSidePanelPorts.delete(windowId);
        });

        port.onMessage.addListener((msg) => {
          if (msg?.type === 'CLOSE_SIDEPANEL') {
            activeSidePanelPorts.delete(windowId);
          }
        });
      }
    }
  });
}

// Action click handler
if (chrome.action && chrome.action.onClicked) {
  chrome.action.onClicked.addListener(async (tab) => {
    if (tab.windowId) {
      if (activeSidePanelPorts.has(tab.windowId)) {
        const port = activeSidePanelPorts.get(tab.windowId);
        try {
          port?.postMessage({ type: 'CLOSE_SIDEPANEL' });
        } catch {}
        chrome.runtime.sendMessage({ type: 'CLOSE_SIDEPANEL' }).catch(() => {});
        activeSidePanelPorts.delete(tab.windowId);
      } else if (chrome.sidePanel?.open) {
        chrome.sidePanel.open({ windowId: tab.windowId }).catch(() => {});
      }
    }
  });
}

/**
 * Discard/Hibernate inactive tabs across all windows
 */
export async function hibernateInactiveTabs(): Promise<{ discardedCount: number }> {
  try {
    const tabs = await chrome.tabs.query({ active: false });
    let discardedCount = 0;

    for (const tab of tabs) {
      if (tab.id && !tab.pinned && !tab.audible && !tab.discarded) {
        try {
          await chrome.tabs.discard(tab.id);
          discardedCount++;
        } catch {}
      }
    }

    return { discardedCount };
  } catch {
    return { discardedCount: 0 };
  }
}

/**
 * Handle shortcut commands from chrome.commands
 */
chrome.commands.onCommand.addListener(async (command) => {
  const [settings, [activeTab]] = await Promise.all([
    getSettings(),
    chrome.tabs.query({ active: true, currentWindow: true }),
  ]);

  if (command === 'toggle_command_palette') {
    if (settings.enableShortcutCommandPalette && activeTab?.id) {
      chrome.tabs.sendMessage(activeTab.id, { type: 'TOGGLE_COMMAND_PALETTE' }).catch(() => {});
    }
  } else if (command === 'clean_url_copy') {
    if (settings.enableShortcutCleanUrl && activeTab?.url) {
      const cleaned = cleanUrl(activeTab.url);
      if (activeTab.id) {
        chrome.tabs.sendMessage(activeTab.id, {
          type: 'COPY_TO_CLIPBOARD',
          payload: { text: cleaned, message: 'Clean URL copied to clipboard!' },
        }).catch(() => {});
      }
    }
  } else if (command === 'copy_markdown_link') {
    if (settings.enableShortcutMarkdownLink && activeTab?.url && activeTab.title) {
      const md = formatMarkdownLink(activeTab.title, activeTab.url);
      if (activeTab.id) {
        chrome.tabs.sendMessage(activeTab.id, {
          type: 'COPY_TO_CLIPBOARD',
          payload: { text: md, message: 'Markdown link copied!' },
        }).catch(() => {});
      }
    }
  } else if (command === 'search_selected_text') {
    if (settings.enableShortcutSearchSelected && activeTab?.id) {
      chrome.tabs.sendMessage(activeTab.id, { type: 'TRIGGER_SEARCH_SELECTED' }).catch(() => {});
    }
  }
});

/**
 * Message handler for extension communication
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SEARCH_SELECTED_TEXT' && message.query) {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(message.query)}`;
    chrome.tabs.create({ url: searchUrl, active: true }).catch(() => {});
    sendResponse({ success: true });
    return true;
  }

  if (message.type === 'SIDEPANEL_MOUNTED' && message.windowId) {
    sendResponse({ success: true });
    return true;
  }

  if (message.type === 'SIDEPANEL_UNMOUNTED' && message.windowId) {
    activeSidePanelPorts.delete(message.windowId);
    sendResponse({ success: true });
    return true;
  }

  if (message.type === 'TOGGLE_SIDEPANEL' || message.type === 'OPEN_SIDEPANEL') {
    const handleToggle = async () => {
      let targetWindowId = sender.tab?.windowId;
      if (!targetWindowId && typeof chrome.tabs !== 'undefined') {
        const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
        targetWindowId = activeTab?.windowId;
      }
      if (!targetWindowId && typeof chrome.windows !== 'undefined') {
        const currentWin = await chrome.windows.getCurrent().catch(() => null);
        targetWindowId = currentWin?.id;
      }

      if (targetWindowId) {
        if (activeSidePanelPorts.has(targetWindowId)) {
          // It is currently open -> close it
          const port = activeSidePanelPorts.get(targetWindowId);
          try {
            port?.postMessage({ type: 'CLOSE_SIDEPANEL' });
          } catch {}
          chrome.runtime.sendMessage({ type: 'CLOSE_SIDEPANEL' }).catch(() => {});
          activeSidePanelPorts.delete(targetWindowId);
          return { action: 'closed' };
        } else if (chrome.sidePanel?.open) {
          try {
            await chrome.sidePanel.open({ windowId: targetWindowId });
            return { action: 'opened' };
          } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            return { error: msg };
          }
        }
      }
      return { error: 'No target window found' };
    };

    handleToggle().then(sendResponse);
    return true;
  }

  if (message.type === 'HIBERNATE_INACTIVE_TABS') {
    hibernateInactiveTabs().then(sendResponse);
    return true;
  }

  if (message.type === 'GET_SETTINGS') {
    getSettings().then(sendResponse);
    return true;
  }

  if (message.type === 'GET_PALETTE_DATA') {
    Promise.all([
      chrome.tabs ? chrome.tabs.query({}) : Promise.resolve([]),
      chrome.bookmarks && chrome.bookmarks.getRecent
        ? chrome.bookmarks.getRecent(50).catch(() => [])
        : Promise.resolve([]),
      chrome.windows && chrome.windows.getCurrent
        ? chrome.windows.getCurrent().catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([tabs, bookmarks, currentWin]) => {
        sendResponse({
          tabs: tabs || [],
          bookmarks: bookmarks || [],
          currentWindowId: currentWin?.id || null,
        });
      })
      .catch(() => {
        sendResponse({ tabs: [], bookmarks: [], currentWindowId: null });
      });
    return true;
  }

  if (message.type === 'SWITCH_TO_TAB') {
    const { tabId, windowId } = message.payload || {};
    if (tabId && chrome.tabs) {
      chrome.tabs.update(tabId, { active: true }).catch(() => {});
    }
    if (windowId && chrome.windows) {
      chrome.windows.update(windowId, { focused: true }).catch(() => {});
    }
    sendResponse({ success: true });
    return true;
  }

  return false;
});
