import { cleanUrl, extractDomain } from './urlCleaner.ts';
import { fuzzySearch } from './fuzzySearch.ts';
import type { TabGroupCluster, WindowCluster } from '../types/index.ts';

/**
 * Cluster tabs into groups by their domain.
 * Pure function: Immutably transforms tab array into domain clusters.
 */
export function clusterTabsByDomain(
  tabs: readonly chrome.tabs.Tab[]
): readonly TabGroupCluster[] {
  const groupsMap = new Map<string, { tabs: chrome.tabs.Tab[]; favIconUrl?: string }>();

  tabs.forEach((tab) => {
    const domain = extractDomain(tab.url || '');
    const existing = groupsMap.get(domain);
    if (existing) {
      existing.tabs.push(tab);
      if (!existing.favIconUrl && tab.favIconUrl) {
        existing.favIconUrl = tab.favIconUrl;
      }
    } else {
      groupsMap.set(domain, {
        tabs: [tab],
        favIconUrl: tab.favIconUrl,
      });
    }
  });

  const clusters: TabGroupCluster[] = Array.from(groupsMap.entries()).map(
    ([domain, data]) => ({
      domain,
      count: data.tabs.length,
      tabs: Object.freeze([...data.tabs]),
      favIconUrl: data.favIconUrl,
    })
  );

  // Sort clusters: larger clusters first
  return clusters.sort((a, b) => b.count - a.count);
}

/**
 * Creates an index-based friendly window number mapping (1, 2, 3, etc.)
 * with the active/current window assigned as Window 1, and subsequent windows numbered sequentially.
 */
export function getWindowNumberMap(
  tabs: readonly chrome.tabs.Tab[],
  currentWindowId?: number
): ReadonlyMap<number, number> {
  const windowNumberMap = new Map<number, number>();
  let currentNum = 1;

  if (currentWindowId !== undefined) {
    windowNumberMap.set(currentWindowId, currentNum++);
  }

  tabs.forEach((tab) => {
    if (tab.windowId !== undefined && !windowNumberMap.has(tab.windowId)) {
      windowNumberMap.set(tab.windowId, currentNum++);
    }
  });

  return windowNumberMap;
}

/**
 * Cluster tabs by their parent Chrome Window or Application instance.
 * Pure function: Groups tabs by windowId and identifies active window & app windows.
 * Names windows sequentially as Window 1, Window 2, Window 3, etc.
 */
export function clusterTabsByWindow(
  tabs: readonly chrome.tabs.Tab[],
  currentWindowId?: number,
  windowTypeMap: ReadonlyMap<number, string> = new Map()
): readonly WindowCluster[] {
  const windowMap = new Map<number, chrome.tabs.Tab[]>();
  const windowNumberMap = getWindowNumberMap(tabs, currentWindowId);

  tabs.forEach((tab) => {
    const wId = tab.windowId || 0;
    const list = windowMap.get(wId) || [];
    list.push(tab);
    windowMap.set(wId, list);
  });

  const clusters: WindowCluster[] = Array.from(windowMap.entries()).map(([wId, winTabs]) => {
    const isCurrent = currentWindowId !== undefined && wId === currentWindowId;
    const winType = windowTypeMap.get(wId) || 'normal';
    const friendlyNum = windowNumberMap.get(wId) || 1;
    
    let title = isCurrent ? `Window ${friendlyNum} (Active)` : `Window ${friendlyNum}`;
    if (winType === 'app' || winType === 'popup') {
      const firstTab = winTabs[0];
      title = firstTab?.title ? `App: ${firstTab.title.slice(0, 24)}` : `App Window ${friendlyNum}`;
    }

    return {
      windowId: wId,
      title,
      isCurrent,
      count: winTabs.length,
      type: winType,
      tabs: Object.freeze([...winTabs]),
    };
  });

  // Sort: Active window first, then by friendly window number
  return clusters.sort((a, b) => {
    if (a.isCurrent) return -1;
    if (b.isCurrent) return 1;
    const numA = windowNumberMap.get(a.windowId) || 999;
    const numB = windowNumberMap.get(b.windowId) || 999;
    return numA - numB;
  });
}

/**
 * Identify duplicate tabs by clean URL across any number of windows.
 * Keeps the first instance and returns all duplicates to be closed.
 */
export function findDuplicateTabs(
  tabs: readonly chrome.tabs.Tab[]
): readonly chrome.tabs.Tab[] {
  const seenUrls = new Set<string>();
  const duplicates: chrome.tabs.Tab[] = [];

  tabs.forEach((tab) => {
    if (!tab.url) return;
    const canonical = cleanUrl(tab.url).toLowerCase();
    if (seenUrls.has(canonical)) {
      duplicates.push(tab);
    } else {
      seenUrls.add(canonical);
    }
  });

  return Object.freeze(duplicates);
}

/**
 * Filter tabs using fuzzy search on title and clean URL
 */
export function filterTabs(
  tabs: readonly chrome.tabs.Tab[],
  query: string
): readonly chrome.tabs.Tab[] {
  if (!query || !query.trim()) {
    return Object.freeze([...tabs]);
  }

  return fuzzySearch(tabs, query, (tab) => [
    tab.title || '',
    tab.url || '',
    extractDomain(tab.url || ''),
  ]);
}

/**
 * Estimate RAM savings from hibernated/discarded tabs
 * Typical Chrome tab consumes ~80MB - 200MB. Hibernated tab ~5MB.
 */
export function estimateRamSavingsMB(hibernatedTabCount: number): number {
  return Math.max(0, hibernatedTabCount * 120);
}
