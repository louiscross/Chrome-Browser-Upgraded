import { describe, it, expect } from 'vitest';
import {
  clusterTabsByDomain,
  clusterTabsByWindow,
  findDuplicateTabs,
  filterTabs,
  estimateRamSavingsMB,
} from '../tabManager.ts';

describe('tabManager Service', () => {
  const mockTabs = [
    {
      id: 1,
      index: 0,
      windowId: 1,
      highlighted: false,
      active: true,
      pinned: false,
      incognito: false,
      selected: true,
      discarded: false,
      autoDiscardable: true,
      groupId: -1,
      title: 'GitHub Repo',
      url: 'https://github.com/facebook/react',
    },
    {
      id: 2,
      index: 1,
      windowId: 1,
      highlighted: false,
      active: false,
      pinned: false,
      incognito: false,
      selected: false,
      discarded: false,
      autoDiscardable: true,
      groupId: -1,
      title: 'GitHub Issues',
      url: 'https://github.com/facebook/react/issues',
    },
    {
      id: 3,
      index: 2,
      windowId: 2,
      highlighted: false,
      active: false,
      pinned: false,
      incognito: false,
      selected: false,
      discarded: true,
      autoDiscardable: true,
      groupId: -1,
      title: 'Reddit Home',
      url: 'https://www.reddit.com/',
    },
    {
      id: 4,
      index: 3,
      windowId: 3,
      highlighted: false,
      active: false,
      pinned: false,
      incognito: false,
      selected: false,
      discarded: false,
      autoDiscardable: true,
      groupId: -1,
      title: 'Slack App Web',
      url: 'https://app.slack.com/client',
    },
  ] as unknown as chrome.tabs.Tab[];

  it('should cluster tabs by domain', () => {
    const clusters = clusterTabsByDomain(mockTabs);
    expect(clusters.length).toBe(3);
    expect(clusters[0].domain).toBe('github.com');
    expect(clusters[0].count).toBe(2);
  });

  it('should find duplicate tabs across windows', () => {
    const tabsWithDupes = [
      ...mockTabs,
      {
        id: 5,
        title: 'GitHub Duplicate',
        url: 'https://github.com/facebook/react?utm_source=test',
      } as unknown as chrome.tabs.Tab,
    ];
    const duplicates = findDuplicateTabs(tabsWithDupes);
    expect(duplicates.length).toBe(1);
    expect(duplicates[0].id).toBe(5);
  });

  it('should cluster tabs by parent window and identify active window & app windows', () => {
    const windowTypes = new Map<number, string>([[3, 'app']]);
    const windowClusters = clusterTabsByWindow(mockTabs, 1, windowTypes);

    expect(windowClusters.length).toBe(3);
    expect(windowClusters[0].isCurrent).toBe(true);
    expect(windowClusters[0].title).toBe('Window 1 (Active)');
    expect(windowClusters[0].count).toBe(2);

    const appCluster = windowClusters.find((w) => w.windowId === 3);
    expect(appCluster?.title).toContain('App: Slack App Web');
  });

  it('should filter tabs using fuzzy search', () => {
    const filtered = filterTabs(mockTabs, 'slack');
    expect(filtered.length).toBe(1);
    expect(filtered[0].id).toBe(4);
  });

  it('should calculate RAM savings estimation accurately', () => {
    expect(estimateRamSavingsMB(0)).toBe(0);
    expect(estimateRamSavingsMB(5)).toBe(600);
  });
});
