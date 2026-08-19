import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  ExternalLink,
  Bookmark,
  Link,
  Layers,
  Copy,
  Zap,
  AppWindow,
  Globe,
  ArrowRight,
  Sparkles,
  X,
  Compass,
} from 'lucide-react';
import { fuzzySearch } from '../services/fuzzySearch.ts';
import { cleanUrl, extractDomain } from '../services/urlCleaner.ts';
import { formatMarkdownLink } from '../services/markdownFormatter.ts';
import { copyToClipboard } from '../services/clipboard.ts';
import { getWindowNumberMap } from '../services/tabManager.ts';
import { getSettings } from '../services/storage.ts';
import type { ExtensionSettings } from '../types/index.ts';

interface CommandPaletteProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

type PaletteCategory = 'All' | 'Tab' | 'Bookmark' | 'Action';

interface PaletteItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly domain?: string;
  readonly category: 'Tab' | 'Action' | 'Bookmark' | 'Search';
  readonly icon: React.ReactNode;
  readonly badge?: string;
  readonly onSelect: () => Promise<void> | void;
}

/**
 * Highlight matching substring in text for instant visual recognition
 */
function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query || !query.trim() || !text) {
    return <span>{text}</span>;
  }

  const q = query.trim().toLowerCase();
  const lower = text.toLowerCase();
  const idx = lower.indexOf(q);

  if (idx === -1) {
    return <span>{text}</span>;
  }

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);

  return (
    <span>
      {before}
      <span className="text-[#8ab4f8] font-bold bg-[#8ab4f8]/15 px-0.5 rounded">
        {match}
      </span>
      {after}
    </span>
  );
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<PaletteCategory>('All');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeTabs, setActiveTabs] = useState<readonly chrome.tabs.Tab[]>([]);
  const [currentWindowId, setCurrentWindowId] = useState<number | null>(null);
  const [bookmarks, setBookmarks] = useState<readonly chrome.bookmarks.BookmarkTreeNode[]>([]);
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Load tabs across ALL windows, bookmarks, and settings on open
  useEffect(() => {
    if (!isOpen) return;

    setQuery('');
    setActiveCategory('All');
    setSelectedIndex(0);

    getSettings().then(setSettings).catch(() => {});

    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'GET_PALETTE_DATA' }, (response) => {
        if (response && !chrome.runtime.lastError) {
          if (Array.isArray(response.tabs)) setActiveTabs(response.tabs);
          if (Array.isArray(response.bookmarks)) setBookmarks(response.bookmarks);
          if (response.currentWindowId) setCurrentWindowId(response.currentWindowId);
        }
      });
    }

    setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
  }, [isOpen]);

  // Built-in actions
  const builtInActions: PaletteItem[] = useMemo(() => [
    {
      id: 'action-clean-url',
      title: 'Copy Clean URL',
      subtitle: 'Strip tracking & affiliate parameters from current page',
      domain: 'clean-url',
      category: 'Action',
      icon: <Link className="w-4 h-4 text-sky-400" />,
      onSelect: async () => {
        const cleaned = cleanUrl(window.location.href);
        await copyToClipboard(cleaned);
        onClose();
      },
    },
    {
      id: 'action-copy-markdown',
      title: 'Copy Page as Markdown Link',
      subtitle: `[${document.title.slice(0, 36)}...](...)`,
      domain: 'markdown-link',
      category: 'Action',
      icon: <Copy className="w-4 h-4 text-purple-400" />,
      onSelect: async () => {
        const md = formatMarkdownLink(document.title, window.location.href);
        await copyToClipboard(md);
        onClose();
      },
    },
    {
      id: 'action-hibernate-tabs',
      title: 'Hibernate Background Tabs',
      subtitle: 'Reclaim memory across all inactive tabs',
      domain: 'ram-optimizer',
      category: 'Action',
      icon: <Zap className="w-4 h-4 text-amber-400 fill-amber-400/30" />,
      onSelect: () => {
        chrome.runtime?.sendMessage({ type: 'HIBERNATE_INACTIVE_TABS' });
        onClose();
      },
    },
    {
      id: 'action-open-sidepanel',
      title: 'Open Side Panel Tab Hub',
      subtitle: 'Multi-row tab matrix, workspaces & scratchpad',
      domain: 'sidepanel',
      category: 'Action',
      icon: <Layers className="w-4 h-4 text-emerald-400" />,
      onSelect: () => {
        chrome.runtime?.sendMessage({ type: 'OPEN_SIDEPANEL' });
        onClose();
      },
    },
  ], [onClose]);

  // Tab and Bookmark Items with Sequential Window Numbering
  const allItems = useMemo(() => {
    const windowNumberMap = getWindowNumberMap(activeTabs, currentWindowId ?? undefined);

    const tabItems: PaletteItem[] = activeTabs.map((tab) => {
      const isOtherWindow = currentWindowId !== null && tab.windowId !== currentWindowId;
      const friendlyNum = tab.windowId ? windowNumberMap.get(tab.windowId) || 1 : 1;
      const windowBadge = isOtherWindow ? `Window ${friendlyNum}` : 'Active Window';
      const domain = extractDomain(tab.url || '');

      return {
        id: `tab-${tab.id}`,
        title: tab.title || 'Untitled Tab',
        subtitle: tab.url || '',
        domain,
        category: 'Tab',
        badge: windowBadge,
        icon: tab.favIconUrl ? (
          <img src={tab.favIconUrl} alt="" className="w-4 h-4 rounded shrink-0 object-contain" />
        ) : isOtherWindow ? (
          <AppWindow className="w-4 h-4 text-purple-400 shrink-0" />
        ) : (
          <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
        ),
        onSelect: () => {
          chrome.runtime?.sendMessage({
            type: 'SWITCH_TO_TAB',
            payload: { tabId: tab.id, windowId: tab.windowId },
          });
          onClose();
        },
      };
    });

    const bookmarkItems: PaletteItem[] = bookmarks.map((bm) => {
      const domain = extractDomain(bm.url || '');
      return {
        id: `bm-${bm.id}`,
        title: bm.title || 'Bookmark',
        subtitle: bm.url || '',
        domain,
        category: 'Bookmark',
        icon: <Bookmark className="w-4 h-4 text-amber-400 shrink-0" />,
        onSelect: () => {
          if (bm.url) {
            window.location.href = bm.url;
          }
          onClose();
        },
      };
    });

    return [...builtInActions, ...tabItems, ...bookmarkItems];
  }, [activeTabs, bookmarks, currentWindowId, builtInActions, onClose]);

  // High-precision fuzzy search filtering
  const filteredItems = useMemo(() => {
    let pool = allItems;
    if (activeCategory !== 'All') {
      pool = pool.filter((item) => item.category === activeCategory);
    }

    const trimmed = query.trim();
    if (!trimmed) {
      return pool;
    }

    // High accuracy multi-field search
    const matched = fuzzySearch(pool, trimmed, (item) => [
      item.title,
      item.domain || '',
      item.category,
      item.badge || '',
    ]);

    // When searching a keyword, add instant Google Search & Direct URL actions
    const dynamicSearchActions: PaletteItem[] = [];

    // 1. Web Search Action
    dynamicSearchActions.push({
      id: 'dynamic-web-search',
      title: `Search the web for "${trimmed}"`,
      subtitle: `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`,
      category: 'Search',
      icon: <Globe className="w-4 h-4 text-[#8ab4f8] shrink-0" />,
      onSelect: () => {
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
        if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
          chrome.runtime.sendMessage({ type: 'SEARCH_SELECTED_TEXT', query: trimmed });
        } else {
          window.open(searchUrl, '_blank');
        }
        onClose();
      },
    });

    // 2. Direct URL navigation if query looks like a domain or URL
    if (
      trimmed.includes('.') &&
      !trimmed.includes(' ') &&
      (trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        /^[a-zA-Z0-9-]+\.[a-zA-Z]{2,}/.test(trimmed))
    ) {
      const targetUrl = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
      dynamicSearchActions.push({
        id: 'dynamic-direct-url',
        title: `Navigate to ${trimmed}`,
        subtitle: targetUrl,
        category: 'Search',
        icon: <Compass className="w-4 h-4 text-emerald-400 shrink-0" />,
        onSelect: () => {
          window.location.href = targetUrl;
          onClose();
        },
      });
    }

    return [...dynamicSearchActions, ...matched];
  }, [allItems, activeCategory, query, onClose]);

  // Keep selected index within bounds
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredItems.length, activeCategory]);

  // Scroll active item into view
  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.children[selectedIndex] as HTMLElement;
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(
          (prev) => (prev - 1 + (filteredItems.length || 1)) % (filteredItems.length || 1)
        );
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const categories: PaletteCategory[] = ['All', 'Tab', 'Bookmark', 'Action'];
        const currentIdx = categories.indexOf(activeCategory);
        const nextIdx = e.shiftKey
          ? (currentIdx - 1 + categories.length) % categories.length
          : (currentIdx + 1) % categories.length;
        setActiveCategory(categories[nextIdx]);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].onSelect();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, activeCategory, onClose]);

  if (!isOpen) return null;

  const counts = {
    all: allItems.length,
    tabs: allItems.filter((i) => i.category === 'Tab').length,
    bookmarks: allItems.filter((i) => i.category === 'Bookmark').length,
    actions: allItems.filter((i) => i.category === 'Action').length,
  };

  const isLight = settings?.theme === 'light';
  const isArc = settings?.theme === 'arc';
  const isOled = settings?.theme === 'oled';
  const arcAccent = settings?.arcAccentColor || '#c084fc';

  // Dynamic Google Chrome / Material You theme styling
  const containerBg = isOled ? '#000000' : isLight ? '#ffffff' : '#202124';
  const headerBg = isOled ? '#0a0a0c' : isLight ? '#f1f3f4' : '#28292a';
  const borderColor = isLight ? '#dadce0' : '#3c4043';
  const textColor = isLight ? '#202124' : '#e8eaed';
  const textMuted = isLight ? '#5f6368' : '#9aa0a6';
  const accentColor = isArc ? arcAccent : isLight ? '#1a73e8' : '#8ab4f8';
  const activeItemBg = isArc
    ? `${arcAccent}20`
    : isLight
    ? 'rgba(26, 115, 232, 0.08)'
    : 'rgba(138, 180, 248, 0.12)';
  const activeItemBorder = isArc ? arcAccent : isLight ? '#1a73e8' : '#8ab4f8';

  return (
    <div
      className="fixed inset-0 z-[9999999] flex items-start justify-center pt-16 bg-black/40 backdrop-blur-[3px] p-4 font-sans animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[54vh] transition-all"
        onClick={(e) => e.stopPropagation()}
        style={{
          borderRadius: '24px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: borderColor,
          backgroundColor: containerBg,
          color: textColor,
          fontFamily:
            '"Google Sans", "Google Sans Text", Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
          boxShadow: '0 20px 50px -10px rgba(0,0,0,0.5)',
        }}
      >
        {/* Search Omnibox Header */}
        <div
          className="flex items-center gap-2.5 px-4 py-3 border-b transition-colors"
          style={{ backgroundColor: headerBg, borderColor: borderColor }}
        >
          <div
            className="p-1.5 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${accentColor}20` }}
          >
            {query.trim() ? (
              <Search className="w-3.5 h-3.5" style={{ color: accentColor }} />
            ) : (
              <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
            )}
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tabs, windows, bookmarks, or actions..."
            style={{
              color: textColor,
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '14px',
              fontWeight: 500,
              width: '100%',
              fontFamily: 'inherit',
              caretColor: accentColor,
            }}
          />

          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full hover:bg-black/10 transition text-slate-400 hover:text-slate-200 shrink-0"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="flex items-center gap-1 shrink-0">
            <kbd
              className="px-2 py-0.5 text-[10px] font-mono border rounded-full"
              style={{
                backgroundColor: containerBg,
                borderColor: borderColor,
                color: textMuted,
              }}
            >
              Esc
            </kbd>
          </div>
        </div>

        {/* Category Pills Bar */}
        <div
          className="flex items-center gap-1 px-3 py-1.5 border-b overflow-x-auto text-xs"
          style={{ borderColor: borderColor, backgroundColor: containerBg }}
        >
          {(
            [
              { key: 'All', label: 'All', count: counts.all },
              { key: 'Tab', label: 'Tabs', count: counts.tabs },
              { key: 'Bookmark', label: 'Bookmarks', count: counts.bookmarks },
              { key: 'Action', label: 'Actions', count: counts.actions },
            ] as const
          ).map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition active:scale-95 shrink-0"
                style={{
                  backgroundColor: isActive ? accentColor : headerBg,
                  color: isActive ? (isLight ? '#ffffff' : '#181824') : textMuted,
                  border: `1px solid ${isActive ? accentColor : borderColor}`,
                }}
              >
                <span>{cat.label}</span>
                <span
                  className="px-1.5 py-0.2 text-[9px] rounded-full font-mono font-bold"
                  style={{
                    backgroundColor: isActive ? 'rgba(0,0,0,0.18)' : 'rgba(128,128,128,0.15)',
                  }}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}

          <div className="ml-auto text-[10px] font-mono shrink-0" style={{ color: textMuted }}>
            {filteredItems.length} result{filteredItems.length === 1 ? '' : 's'}
          </div>
        </div>

        {/* Results List */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-1.5 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center space-y-1.5" style={{ color: textMuted }}>
              <Compass className="w-6 h-6 mx-auto opacity-40" />
              <div className="text-xs font-semibold">No matching tabs or commands</div>
              <div className="text-[11px]">
                Press <span className="font-mono font-bold">Esc</span> to dismiss or try a different term
              </div>
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => item.onSelect()}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className="flex items-center justify-between px-3 py-2 cursor-pointer transition border"
                  style={{
                    borderRadius: '16px',
                    backgroundColor: isSelected ? activeItemBg : 'transparent',
                    borderColor: isSelected ? activeItemBorder : 'transparent',
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="p-1.5 rounded-xl border flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: headerBg,
                        borderColor: borderColor,
                      }}
                    >
                      {item.icon}
                    </div>

                    <div className="min-w-0">
                      <div
                        className="text-xs font-semibold truncate flex items-center gap-1.5"
                        style={{ color: textColor }}
                      >
                        <HighlightedText text={item.title} query={query} />
                        {item.badge && (
                          <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full text-[9px] font-mono shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </div>

                      {item.subtitle && (
                        <div
                          className="text-[10px] truncate font-mono mt-0.5"
                          style={{ color: textMuted }}
                        >
                          {item.domain && (
                            <span className="font-semibold text-slate-300 mr-1">
                              {item.domain}
                            </span>
                          )}
                          <span>{item.subtitle}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    {isSelected && (
                      <div
                        className="flex items-center gap-1 text-[10px] font-semibold"
                        style={{ color: accentColor }}
                      >
                        <span>
                          {item.category === 'Tab'
                            ? 'Switch'
                            : item.category === 'Search'
                            ? 'Search'
                            : item.category === 'Bookmark'
                            ? 'Open'
                            : 'Run'}
                        </span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </div>
                    )}

                    <span
                      className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border shrink-0"
                      style={{
                        backgroundColor:
                          item.category === 'Tab'
                            ? 'rgba(138,180,248,0.18)'
                            : item.category === 'Bookmark'
                            ? 'rgba(245,158,11,0.18)'
                            : item.category === 'Search'
                            ? 'rgba(16,185,129,0.18)'
                            : 'rgba(168,85,247,0.18)',
                        color:
                          item.category === 'Tab'
                            ? '#8ab4f8'
                            : item.category === 'Bookmark'
                            ? '#fbbf24'
                            : item.category === 'Search'
                            ? '#34d399'
                            : '#c084fc',
                        borderColor:
                          item.category === 'Tab'
                            ? 'rgba(138,180,248,0.3)'
                            : item.category === 'Bookmark'
                            ? 'rgba(245,158,11,0.3)'
                            : item.category === 'Search'
                            ? 'rgba(16,185,129,0.3)'
                            : 'rgba(168,85,247,0.3)',
                      }}
                    >
                      {item.category}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Chrome Spotlight Cheatsheet Footer */}
        <div
          className="px-4 py-2 border-t text-[10px] flex items-center justify-between transition-colors"
          style={{
            backgroundColor: headerBg,
            borderColor: borderColor,
            color: textMuted,
          }}
        >
          <div className="flex items-center gap-2.5">
            <span>
              <kbd
                className="px-1.5 py-0.5 border rounded font-mono text-[9px]"
                style={{ backgroundColor: containerBg, borderColor: borderColor }}
              >
                ↑↓
              </kbd>{' '}
              navigate
            </span>
            <span>
              <kbd
                className="px-1.5 py-0.5 border rounded font-mono text-[9px]"
                style={{ backgroundColor: containerBg, borderColor: borderColor }}
              >
                ↵
              </kbd>{' '}
              open
            </span>
            <span>
              <kbd
                className="px-1.5 py-0.5 border rounded font-mono text-[9px]"
                style={{ backgroundColor: containerBg, borderColor: borderColor }}
              >
                Tab
              </kbd>{' '}
              category
            </span>
          </div>

          <div className="flex items-center gap-1 font-mono text-[9px]" style={{ color: textMuted }}>
            <span>Spotlight</span>
          </div>
        </div>
      </div>
    </div>
  );
};
