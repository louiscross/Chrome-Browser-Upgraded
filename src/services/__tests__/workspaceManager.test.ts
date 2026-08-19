import { describe, it, expect } from 'vitest';
import {
  serializeTabs,
  createWorkspace,
  exportWorkspacesAsJson,
  importWorkspacesFromJson,
  isWorkspace,
} from '../workspaceManager.ts';

describe('workspaceManager Service', () => {
  const mockTabs = [
    {
      id: 101,
      index: 0,
      windowId: 1,
      highlighted: false,
      active: true,
      pinned: true,
      incognito: false,
      selected: true,
      discarded: false,
      autoDiscardable: true,
      groupId: -1,
      title: 'Vite Guide',
      url: 'https://vite.dev/guide/',
    },
    {
      id: 102,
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
      title: 'New Tab',
      url: 'chrome://newtab/',
    },
  ] as unknown as chrome.tabs.Tab[];

  it('should serialize tabs ignoring internal new tabs', () => {
    const serialized = serializeTabs(mockTabs);
    expect(serialized.length).toBe(1);
    expect(serialized[0].title).toBe('Vite Guide');
    expect(serialized[0].domain).toBe('vite.dev');
    expect(serialized[0].pinned).toBe(true);
  });

  it('should create immutable workspace snapshots', () => {
    const ws = createWorkspace('Frontend Dev', mockTabs, '#3b82f6');
    expect(ws.name).toBe('Frontend Dev');
    expect(ws.color).toBe('#3b82f6');
    expect(ws.tabs.length).toBe(1);
    expect(isWorkspace(ws)).toBe(true);
  });

  it('should export and re-import workspaces correctly', () => {
    const ws1 = createWorkspace('Work', mockTabs);
    const json = exportWorkspacesAsJson([ws1]);
    const imported = importWorkspacesFromJson(json);

    expect(imported.length).toBe(1);
    expect(imported[0].name).toBe('Work');
  });

  it('should throw error on invalid JSON string', () => {
    expect(() => importWorkspacesFromJson('invalid')).toThrow();
  });
});
