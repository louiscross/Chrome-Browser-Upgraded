import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Layers,
  Search,
  Zap,
  Link,
  Copy,
  Check,
} from 'lucide-react';
import { cleanUrl } from '../services/urlCleaner.ts';
import { formatMarkdownLink } from '../services/markdownFormatter.ts';
import { estimateRamSavingsMB } from '../services/tabManager.ts';
import { getSettings } from '../services/storage.ts';
import type { ExtensionSettings } from '../types/index.ts';

export const Popup: React.FC = () => {
  const [tabsCount, setTabsCount] = useState<number>(0);
  const [discardedCount, setDiscardedCount] = useState<number>(0);
  const [copiedAction, setCopiedAction] = useState<string | null>(null);
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);

  useEffect(() => {
    getSettings().then(setSettings);

    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ currentWindow: true }, (tabs) => {
        if (!chrome.runtime.lastError && tabs) {
          setTabsCount(tabs.length);
          setDiscardedCount(tabs.filter((t) => t.discarded).length);
        }
      });
    }
  }, []);

  const handleOpenSidePanel = async () => {
    if (typeof chrome !== 'undefined') {
      const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (currentTab?.windowId && chrome.sidePanel?.open) {
        await chrome.sidePanel.open({ windowId: currentTab.windowId });
        window.close();
      }
    }
  };

  const handleTriggerCommandPalette = async () => {
    if (typeof chrome !== 'undefined') {
      const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (currentTab?.id) {
        chrome.tabs.sendMessage(currentTab.id, { type: 'TOGGLE_COMMAND_PALETTE' }).catch(() => {});
        window.close();
      }
    }
  };

  const handleCopyCleanUrl = async () => {
    if (typeof chrome !== 'undefined') {
      const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (currentTab?.url) {
        const cleaned = cleanUrl(currentTab.url);
        await navigator.clipboard.writeText(cleaned);
        setCopiedAction('clean-url');
        setTimeout(() => setCopiedAction(null), 1500);
      }
    }
  };

  const handleCopyMarkdown = async () => {
    if (typeof chrome !== 'undefined') {
      const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (currentTab?.url && currentTab.title) {
        const md = formatMarkdownLink(currentTab.title, currentTab.url);
        await navigator.clipboard.writeText(md);
        setCopiedAction('markdown');
        setTimeout(() => setCopiedAction(null), 1500);
      }
    }
  };

  const handleHibernate = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'HIBERNATE_INACTIVE_TABS' }, () => {
        setDiscardedCount((prev) => prev + 1);
        setCopiedAction('hibernate');
        setTimeout(() => setCopiedAction(null), 1500);
      });
    }
  };

  const ramSavedMB = estimateRamSavingsMB(discardedCount);

  const arcCustomStyle =
    settings?.theme === 'arc' && settings?.arcAccentColor
      ? ({
          '--accent-color': settings.arcAccentColor,
          '--accent-hover': settings.arcAccentColor,
          '--accent-bg': `${settings.arcAccentColor}28`,
          '--accent-text': settings.arcAccentColor,
          '--chip-active-bg': settings.arcAccentColor,
          '--chip-active-text': '#181824',
        } as React.CSSProperties)
      : undefined;

  return (
    <div
      style={arcCustomStyle}
      className={`p-4 bg-chrome-bgPrimary text-chrome-textPrimary font-sans theme-${
        settings?.theme || 'dark'
      } space-y-3 w-[300px] transition-colors duration-200`}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-chrome-border">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-chrome-accentBg border border-chrome-border rounded-xl">
            <Sparkles className="w-4 h-4 text-chrome-accent" />
          </div>
          <div>
            <div className="text-xs font-bold text-chrome-textPrimary">Browser Upgraded</div>
            <div className="text-[10px] text-chrome-textMuted font-mono">
              {tabsCount} Active Tabs • {ramSavedMB > 0 ? `${ramSavedMB}MB Freed` : 'Optimized'}
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        onClick={handleOpenSidePanel}
        className="w-full flex items-center justify-between p-2.5 bg-chrome-accent hover:bg-chrome-accentHover text-chrome-chipText rounded-2xl shadow-sm transition font-semibold text-xs"
      >
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4" />
          <span>Open Side Panel Hub</span>
        </div>
        <kbd className="px-2 py-0.5 bg-black/15 rounded-full text-[10px] font-mono">Alt+S</kbd>
      </button>

      {/* Quick Tool Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <button
          onClick={handleTriggerCommandPalette}
          className="flex flex-col items-start p-2.5 bg-chrome-bgCard hover:bg-chrome-bgHover border border-chrome-border rounded-2xl transition"
        >
          <div className="flex items-center justify-between w-full text-chrome-textMuted mb-1">
            <Search className="w-3.5 h-3.5 text-chrome-accent" />
            <span className="text-[10px] font-mono">Ctrl+K</span>
          </div>
          <span className="font-semibold text-chrome-textPrimary">Spotlight</span>
          <span className="text-[10px] text-chrome-textMuted">Tabs & Actions</span>
        </button>

        <button
          onClick={handleHibernate}
          className="flex flex-col items-start p-2.5 bg-chrome-bgCard hover:bg-chrome-bgHover border border-amber-500/30 hover:border-amber-500/60 rounded-2xl transition group"
        >
          <div className="flex items-center justify-between w-full text-chrome-textMuted mb-1">
            {copiedAction === 'hibernate' ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400/30 group-hover:fill-amber-400" />
            )}
            <span className="text-[10px] font-bold px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded-full font-mono">RAM</span>
          </div>
          <span className="font-semibold text-chrome-textPrimary">Sleep Tabs</span>
          <span className="text-[10px] text-chrome-textMuted">Reclaim memory</span>
        </button>

        <button
          onClick={handleCopyCleanUrl}
          className="flex flex-col items-start p-2.5 bg-chrome-bgCard hover:bg-chrome-bgHover border border-chrome-border rounded-2xl transition"
        >
          <div className="flex items-center justify-between w-full text-chrome-textMuted mb-1">
            {copiedAction === 'clean-url' ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Link className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span className="text-[10px] font-mono">Alt+C</span>
          </div>
          <span className="font-semibold text-chrome-textPrimary">Clean URL</span>
          <span className="text-[10px] text-chrome-textMuted">Strip tracking</span>
        </button>

        <button
          onClick={handleCopyMarkdown}
          className="flex flex-col items-start p-2.5 bg-chrome-bgCard hover:bg-chrome-bgHover border border-chrome-border rounded-2xl transition"
        >
          <div className="flex items-center justify-between w-full text-chrome-textMuted mb-1">
            {copiedAction === 'markdown' ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-purple-400" />
            )}
            <span className="text-[10px] font-mono">Alt+M</span>
          </div>
          <span className="font-semibold text-chrome-textPrimary">Markdown</span>
          <span className="text-[10px] text-chrome-textMuted">[Title](URL)</span>
        </button>
      </div>
    </div>
  );
};
