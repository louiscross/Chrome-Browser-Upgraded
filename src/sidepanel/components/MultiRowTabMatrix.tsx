import React, { useState } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  FolderTree,
  AppWindow,
  Trash2,
  Zap,
  Volume2,
  VolumeX,
  Pin,
  X,
  Plus,
  ExternalLink,
  ArrowRightCircle,
} from 'lucide-react';
import {
  clusterTabsByDomain,
  clusterTabsByWindow,
  getWindowNumberMap,
  findDuplicateTabs,
  filterTabs,
} from '../../services/tabManager.ts';
import { extractDomain } from '../../services/urlCleaner.ts';
import type { TabViewMode, WindowScope } from '../../types/index.ts';

interface MultiRowTabMatrixProps {
  readonly tabs: readonly chrome.tabs.Tab[];
  readonly currentWindowId?: number;
  readonly windowScope: WindowScope;
  readonly totalAllTabsCount: number;
  readonly onScopeChange: (scope: WindowScope) => void;
  readonly onTabSelect: (tabId: number, windowId?: number) => void;
  readonly onTabClose: (tabId: number) => void;
  readonly onTabMuteToggle: (tabId: number, currentMuted: boolean) => void;
  readonly onTabPinToggle: (tabId: number, currentPinned: boolean) => void;
  readonly onHibernateTabs: () => void;
  readonly onFocusWindow: (windowId: number) => void;
  readonly onMergeWindowTabs: (sourceWindowId: number) => void;
}

export const MultiRowTabMatrix: React.FC<MultiRowTabMatrixProps> = ({
  tabs,
  currentWindowId,
  windowScope,
  totalAllTabsCount,
  onScopeChange,
  onTabSelect,
  onTabClose,
  onTabMuteToggle,
  onTabPinToggle,
  onHibernateTabs,
  onFocusWindow,
  onMergeWindowTabs,
}) => {
  const [viewMode, setViewMode] = useState<TabViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTabs = filterTabs(tabs, searchQuery);
  const duplicates = findDuplicateTabs(tabs);
  const pinnedTabs = filteredTabs.filter((t) => t.pinned);
  const regularTabs = filteredTabs.filter((t) => !t.pinned);

  const domainClusters = clusterTabsByDomain(regularTabs);
  const windowClusters = clusterTabsByWindow(regularTabs, currentWindowId);
  const windowNumberMap = getWindowNumberMap(tabs, currentWindowId);

  const handleCloseDuplicates = () => {
    duplicates.forEach((tab) => {
      if (tab.id) {
        onTabClose(tab.id);
      }
    });
  };

  const handleOpenNewTab = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({});
    }
  };

  return (
    <div className="flex flex-col h-full space-y-3">
      {/* Scope Switcher (Active Window vs All Windows) */}
      <div className="flex items-center justify-between bg-chrome-bgSecondary p-1 rounded-full border border-chrome-border">
        <button
          onClick={() => onScopeChange('current')}
          className={`flex-1 py-1 px-3 rounded-full text-xs font-semibold transition ${
            windowScope === 'current'
              ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm'
              : 'text-chrome-textMuted hover:text-chrome-textPrimary'
          }`}
        >
          Active Window ({tabs.filter((t) => t.windowId === currentWindowId).length})
        </button>
        <button
          onClick={() => onScopeChange('all')}
          className={`flex-1 py-1 px-3 rounded-full text-xs font-semibold transition ${
            windowScope === 'all'
              ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm'
              : 'text-chrome-textMuted hover:text-chrome-textPrimary'
          }`}
        >
          All Windows & Apps ({totalAllTabsCount})
        </button>
      </div>

      {/* Search & Action Bar */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-chrome-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              windowScope === 'all'
                ? 'Search all windows & apps...'
                : 'Search open tabs...'
            }
            className="w-full pl-9 pr-3 py-1.5 bg-chrome-bgSecondary border border-chrome-border rounded-full text-xs text-chrome-textPrimary placeholder-chrome-textMuted focus:outline-none focus:border-chrome-accent focus:ring-1 focus:ring-chrome-accent transition shadow-inner"
          />
        </div>

        {/* View Switcher & Quick Utilities */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center bg-chrome-bgSecondary p-0.5 rounded-full border border-chrome-border">
            <button
              onClick={() => setViewMode('grid')}
              title="Multi-Row Grid View"
              className={`p-1.5 rounded-full transition ${
                viewMode === 'grid'
                  ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm'
                  : 'text-chrome-textMuted hover:text-chrome-textPrimary hover:bg-chrome-bgHover'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('vertical')}
              title="Vertical List View"
              className={`p-1.5 rounded-full transition ${
                viewMode === 'vertical'
                  ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm'
                  : 'text-chrome-textMuted hover:text-chrome-textPrimary hover:bg-chrome-bgHover'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('domain-cluster')}
              title="Group by Domain"
              className={`p-1.5 rounded-full transition ${
                viewMode === 'domain-cluster'
                  ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm'
                  : 'text-chrome-textMuted hover:text-chrome-textPrimary hover:bg-chrome-bgHover'
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('window-cluster')}
              title="Group by Window / App"
              className={`p-1.5 rounded-full transition ${
                viewMode === 'window-cluster'
                  ? 'bg-chrome-chipBg text-chrome-chipText shadow-sm'
                  : 'text-chrome-textMuted hover:text-chrome-textPrimary hover:bg-chrome-bgHover'
              }`}
            >
              <AppWindow className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {duplicates.length > 0 && (
              <button
                onClick={handleCloseDuplicates}
                title={`Close ${duplicates.length} duplicate tab${duplicates.length > 1 ? 's' : ''}`}
                className="flex items-center gap-1 px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-full text-[11px] font-bold shadow-sm transition active:scale-95"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clean ({duplicates.length})</span>
              </button>
            )}

            {/* Vibrant & Clear Hibernate Button */}
            <button
              onClick={onHibernateTabs}
              title="Hibernate background tabs to save memory"
              className="flex items-center gap-1 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-full text-[11px] shadow-sm transition active:scale-95"
            >
              <Zap className="w-3.5 h-3.5 fill-current text-slate-950" />
              <span>Hibernate</span>
            </button>

            <button
              onClick={handleOpenNewTab}
              title="New Tab"
              className="p-1.5 bg-chrome-bgCard hover:bg-chrome-bgHover text-chrome-textMuted hover:text-chrome-textPrimary rounded-full border border-chrome-border transition"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Pinned Tabs Row */}
      {pinnedTabs.length > 0 && (
        <div className="flex items-center gap-1.5 pb-2 border-b border-chrome-border overflow-x-auto">
          {pinnedTabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => tab.id && onTabSelect(tab.id, tab.windowId)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full cursor-pointer border shrink-0 transition ${
                tab.active && tab.windowId === currentWindowId
                  ? 'bg-chrome-accentBg border-chrome-accent text-chrome-accent font-semibold shadow-sm'
                  : 'bg-chrome-bgCard border-chrome-border text-chrome-textPrimary hover:bg-chrome-bgHover'
              }`}
              title={tab.title}
            >
              {tab.favIconUrl ? (
                <img src={tab.favIconUrl} alt="" className="w-3.5 h-3.5 rounded shrink-0" />
              ) : (
                <Pin className="w-3 h-3 text-amber-400" />
              )}
              <span className="text-[11px] font-medium max-w-[100px] truncate">{tab.title}</span>
            </div>
          ))}
        </div>
      )}

      {/* Main Tabs Container */}
      <div className="flex-1 overflow-y-auto pr-0.5 space-y-2">
        {regularTabs.length === 0 ? (
          <div className="text-center py-12 text-chrome-textMuted text-xs">
            No tabs match your search
          </div>
        ) : viewMode === 'grid' ? (
          /* Multi-Row Grid Layout */
          <div className="grid grid-cols-2 gap-2">
            {regularTabs.map((tab) => (
              <TabCard
                key={tab.id}
                tab={tab}
                currentWindowId={currentWindowId}
                windowNumberMap={windowNumberMap}
                onSelect={() => tab.id && onTabSelect(tab.id, tab.windowId)}
                onClose={() => tab.id && onTabClose(tab.id)}
                onMuteToggle={() =>
                  tab.id && onTabMuteToggle(tab.id, Boolean(tab.mutedInfo?.muted))
                }
                onPinToggle={() => tab.id && onTabPinToggle(tab.id, Boolean(tab.pinned))}
              />
            ))}
          </div>
        ) : viewMode === 'vertical' ? (
          /* Vertical Compact List Layout */
          <div className="space-y-1">
            {regularTabs.map((tab) => (
              <TabRow
                key={tab.id}
                tab={tab}
                currentWindowId={currentWindowId}
                windowNumberMap={windowNumberMap}
                onSelect={() => tab.id && onTabSelect(tab.id, tab.windowId)}
                onClose={() => tab.id && onTabClose(tab.id)}
                onMuteToggle={() =>
                  tab.id && onTabMuteToggle(tab.id, Boolean(tab.mutedInfo?.muted))
                }
                onPinToggle={() => tab.id && onTabPinToggle(tab.id, Boolean(tab.pinned))}
              />
            ))}
          </div>
        ) : viewMode === 'domain-cluster' ? (
          /* Domain Clustered Layout */
          <div className="space-y-3">
            {domainClusters.map((cluster) => (
              <div key={cluster.domain} className="space-y-1.5">
                <div className="flex items-center justify-between px-1 text-[11px] font-semibold text-chrome-textMuted">
                  <div className="flex items-center gap-1.5 truncate">
                    {cluster.favIconUrl && (
                      <img src={cluster.favIconUrl} alt="" className="w-3.5 h-3.5 rounded" />
                    )}
                    <span>{cluster.domain}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-chrome-bgSecondary rounded-full text-[10px] text-chrome-textMuted border border-chrome-border font-mono">
                    {cluster.count}
                  </span>
                </div>
                <div className="space-y-1 pl-1.5 border-l-2 border-chrome-border">
                  {cluster.tabs.map((tab) => (
                    <TabRow
                      key={tab.id}
                      tab={tab}
                      currentWindowId={currentWindowId}
                      windowNumberMap={windowNumberMap}
                      onSelect={() => tab.id && onTabSelect(tab.id, tab.windowId)}
                      onClose={() => tab.id && onTabClose(tab.id)}
                      onMuteToggle={() =>
                        tab.id && onTabMuteToggle(tab.id, Boolean(tab.mutedInfo?.muted))
                      }
                      onPinToggle={() => tab.id && onTabPinToggle(tab.id, Boolean(tab.pinned))}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Window / Application Cluster Layout */
          <div className="space-y-3">
            {windowClusters.map((cluster) => (
              <div
                key={cluster.windowId}
                className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AppWindow
                      className={`w-4 h-4 ${
                        cluster.isCurrent ? 'text-chrome-accent' : 'text-purple-400'
                      }`}
                    />
                    <span className="text-xs font-bold text-chrome-textPrimary">{cluster.title}</span>
                    <span className="px-2 py-0.5 bg-chrome-bgSecondary rounded-full text-[10px] font-mono text-chrome-textMuted border border-chrome-border">
                      {cluster.count} tabs
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {!cluster.isCurrent && (
                      <>
                        <button
                          onClick={() => onFocusWindow(cluster.windowId)}
                          className="px-2.5 py-0.5 bg-chrome-accentBg hover:bg-chrome-accent text-chrome-accent hover:text-chrome-chipText rounded-full text-[10px] font-medium transition"
                          title="Bring this window to focus"
                        >
                          Focus
                        </button>
                        <button
                          onClick={() => onMergeWindowTabs(cluster.windowId)}
                          className="p-1 hover:bg-chrome-bgHover text-chrome-textMuted hover:text-chrome-textPrimary rounded-full transition"
                          title="Merge tabs into active window"
                        >
                          <ArrowRightCircle className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  {cluster.tabs.map((tab) => (
                    <TabRow
                      key={tab.id}
                      tab={tab}
                      currentWindowId={currentWindowId}
                      windowNumberMap={windowNumberMap}
                      onSelect={() => tab.id && onTabSelect(tab.id, tab.windowId)}
                      onClose={() => tab.id && onTabClose(tab.id)}
                      onMuteToggle={() =>
                        tab.id && onTabMuteToggle(tab.id, Boolean(tab.mutedInfo?.muted))
                      }
                      onPinToggle={() => tab.id && onTabPinToggle(tab.id, Boolean(tab.pinned))}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface TabItemProps {
  readonly tab: chrome.tabs.Tab;
  readonly currentWindowId?: number;
  readonly windowNumberMap?: ReadonlyMap<number, number>;
  readonly onSelect: () => void;
  readonly onClose: () => void;
  readonly onMuteToggle: () => void;
  readonly onPinToggle: () => void;
}

const TabCard: React.FC<TabItemProps> = ({
  tab,
  currentWindowId,
  windowNumberMap,
  onSelect,
  onClose,
  onMuteToggle,
  onPinToggle,
}) => {
  const isCurrentWindowTab = currentWindowId === undefined || tab.windowId === currentWindowId;
  const friendlyWinNumber = tab.windowId ? windowNumberMap?.get(tab.windowId) || 1 : 1;

  return (
    <div
      onClick={onSelect}
      className={`group relative flex flex-col justify-between p-2.5 rounded-2xl border cursor-pointer transition text-xs ${
        tab.active && isCurrentWindowTab
          ? 'bg-chrome-accentBg border-chrome-accent shadow-chrome text-chrome-textPrimary ring-1 ring-chrome-accent'
          : tab.discarded
          ? 'bg-chrome-bgCard border-chrome-border text-chrome-textMuted opacity-75 hover:opacity-100 hover:bg-chrome-bgHover'
          : 'bg-chrome-bgCard border-chrome-border text-chrome-textPrimary hover:bg-chrome-bgHover hover:border-chrome-accent/50'
      }`}
    >
      <div className="flex items-start justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          {tab.favIconUrl ? (
            <img src={tab.favIconUrl} alt="" className="w-3.5 h-3.5 rounded shrink-0" />
          ) : (
            <ExternalLink className="w-3.5 h-3.5 text-chrome-textMuted shrink-0" />
          )}
          <span className="font-medium truncate text-[11px] text-chrome-textPrimary">{tab.title || 'Untitled'}</span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-chrome-bgHover text-chrome-textMuted hover:text-rose-400 rounded-full transition shrink-0"
          title="Close tab"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

      <div className="flex items-center justify-between mt-2 pt-1 border-t border-chrome-border text-[10px] text-chrome-textMuted">
        <div className="flex items-center gap-1 truncate font-mono">
          <span>{extractDomain(tab.url || '')}</span>
          {!isCurrentWindowTab && (
            <span className="text-[9px] px-1.5 py-0.5 bg-purple-500/20 text-purple-300 rounded-full font-semibold border border-purple-500/30">
              W{friendlyWinNumber}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
          {tab.audible && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMuteToggle();
              }}
              className="p-0.5 hover:text-chrome-textPrimary"
              title={tab.mutedInfo?.muted ? 'Unmute' : 'Mute'}
            >
              {tab.mutedInfo?.muted ? (
                <VolumeX className="w-3 h-3 text-rose-400" />
              ) : (
                <Volume2 className="w-3 h-3 text-emerald-400" />
              )}
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              onPinToggle();
            }}
            className="p-0.5 hover:text-amber-400"
            title="Pin tab"
          >
            <Pin className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

const TabRow: React.FC<TabItemProps> = ({
  tab,
  currentWindowId,
  windowNumberMap,
  onSelect,
  onClose,
  onMuteToggle,
  onPinToggle,
}) => {
  const isCurrentWindowTab = currentWindowId === undefined || tab.windowId === currentWindowId;
  const friendlyWinNumber = tab.windowId ? windowNumberMap?.get(tab.windowId) || 1 : 1;

  return (
    <div
      onClick={onSelect}
      className={`group flex items-center justify-between px-3 py-1.5 rounded-xl border cursor-pointer transition text-xs ${
        tab.active && isCurrentWindowTab
          ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary ring-1 ring-chrome-accent font-medium'
          : tab.discarded
          ? 'bg-chrome-bgCard border-chrome-border text-chrome-textMuted opacity-80 hover:opacity-100 hover:bg-chrome-bgHover'
          : 'bg-chrome-bgCard border-chrome-border text-chrome-textPrimary hover:bg-chrome-bgHover'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {tab.favIconUrl ? (
          <img src={tab.favIconUrl} alt="" className="w-3.5 h-3.5 rounded shrink-0" />
        ) : (
          <ExternalLink className="w-3.5 h-3.5 text-chrome-textMuted shrink-0" />
        )}
        <span className="truncate text-xs font-medium text-chrome-textPrimary">{tab.title || 'Untitled'}</span>
        {!isCurrentWindowTab && (
          <span className="text-[9px] px-1.5 py-0.5 bg-purple-500/20 text-purple-300 rounded-full font-mono font-semibold border border-purple-500/30 shrink-0">
            Window {friendlyWinNumber}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {tab.audible && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMuteToggle();
            }}
            className="p-1 hover:text-chrome-textPrimary rounded-full"
            title={tab.mutedInfo?.muted ? 'Unmute' : 'Mute'}
          >
            {tab.mutedInfo?.muted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
          </button>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            onPinToggle();
          }}
          className="opacity-0 group-hover:opacity-100 p-1 hover:text-amber-400 rounded-full transition"
          title="Pin tab"
        >
          <Pin className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-400 rounded-full transition"
          title="Close tab"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
