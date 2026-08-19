import type { Workspace, WorkspaceTab } from '../types/index.ts';
import { extractDomain } from './urlCleaner.ts';

const DEFAULT_WORKSPACE_COLORS = [
  '#3b82f6', // blue
  '#10b981', // green
  '#8b5cf6', // purple
  '#f59e0b', // amber
  '#ec4899', // pink
  '#06b6d4', // cyan
] as const;

/**
 * Pure serialization of chrome.tabs.Tab array into clean WorkspaceTab array
 */
export function serializeTabs(tabs: readonly chrome.tabs.Tab[]): readonly WorkspaceTab[] {
  return Object.freeze(
    tabs
      .filter((tab) => Boolean(tab.url && !tab.url.startsWith('chrome://newtab')))
      .map((tab) => ({
        id: tab.id,
        title: tab.title || 'Untitled',
        url: tab.url || '',
        favIconUrl: tab.favIconUrl,
        pinned: Boolean(tab.pinned),
        domain: extractDomain(tab.url || ''),
      }))
  );
}

/**
 * Create a new Workspace snapshot object
 */
export function createWorkspace(
  name: string,
  tabs: readonly chrome.tabs.Tab[],
  color?: string
): Workspace {
  const safeName = name.trim() || 'New Workspace';
  const selectedColor =
    color ||
    DEFAULT_WORKSPACE_COLORS[
      Math.floor(Math.random() * DEFAULT_WORKSPACE_COLORS.length)
    ];

  return Object.freeze({
    id: `ws_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: safeName,
    color: selectedColor,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tabs: serializeTabs(tabs),
  });
}

/**
 * Validates whether an unknown object fits the Workspace interface
 */
export function isWorkspace(item: unknown): item is Workspace {
  if (!item || typeof item !== 'object') return false;
  const ws = item as Partial<Workspace>;
  return (
    typeof ws.id === 'string' &&
    typeof ws.name === 'string' &&
    typeof ws.color === 'string' &&
    typeof ws.createdAt === 'number' &&
    Array.isArray(ws.tabs)
  );
}

/**
 * Export workspaces array to formatted JSON string
 */
export function exportWorkspacesAsJson(workspaces: readonly Workspace[]): string {
  return JSON.stringify(workspaces, null, 2);
}

/**
 * Safely parse and import workspaces from JSON string
 */
export function importWorkspacesFromJson(jsonString: string): readonly Workspace[] {
  if (!jsonString || typeof jsonString !== 'string') {
    throw new Error('Invalid input: Expected JSON string');
  }

  try {
    const parsed = JSON.parse(jsonString);
    if (!Array.isArray(parsed)) {
      throw new Error('Expected array of workspaces');
    }

    const validWorkspaces = parsed.filter(isWorkspace).map((ws) => Object.freeze(ws));
    if (validWorkspaces.length === 0 && parsed.length > 0) {
      throw new Error('No valid workspaces found in imported file');
    }

    return Object.freeze(validWorkspaces);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON';
    throw new Error(`Failed to import workspaces: ${msg}`);
  }
}
