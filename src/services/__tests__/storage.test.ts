import { describe, it, expect } from 'vitest';
import {
  getSettings,
  saveSettings,
  getWorkspaces,
  saveWorkspaces,
  getNotes,
  saveNotes,
  DEFAULT_SETTINGS,
} from '../storage.ts';

describe('storage Service', () => {
  it('should return default settings initially', async () => {
    const settings = await getSettings();
    expect(settings.theme).toBe(DEFAULT_SETTINGS.theme);
    expect(settings.defaultTabView).toBe(DEFAULT_SETTINGS.defaultTabView);
    expect(settings.linkPeekTriggerMode).toBe('shift-hold');
    expect(settings.linkPeekDefaultSize).toBe('compact');
    expect(settings.enableAutoDeclineCookies).toBe(true);
    expect(settings.enableShortcutCommandPalette).toBe(true);
    expect(settings.enableShortcutSidePanel).toBe(true);
    expect(settings.enableShortcutCleanUrl).toBe(true);
    expect(settings.enableShortcutMarkdownLink).toBe(true);
    expect(settings.enableShortcutSearchSelected).toBe(true);
  });

  it('should immutably save and retrieve settings', async () => {
    await saveSettings({
      theme: 'oled',
      autoCleanUrlOnCopy: false,
      enableAutoDeclineCookies: false,
      linkPeekTriggerMode: 'always-hover',
      linkPeekDefaultSize: 'large',
      enableShortcutCommandPalette: false,
      enableShortcutCleanUrl: false,
      enableShortcutSearchSelected: false,
    });
    const settings = await getSettings();
    expect(settings.theme).toBe('oled');
    expect(settings.autoCleanUrlOnCopy).toBe(false);
    expect(settings.enableAutoDeclineCookies).toBe(false);
    expect(settings.linkPeekTriggerMode).toBe('always-hover');
    expect(settings.linkPeekDefaultSize).toBe('large');
    expect(settings.enableShortcutCommandPalette).toBe(false);
    expect(settings.enableShortcutCleanUrl).toBe(false);
    expect(settings.enableShortcutSearchSelected).toBe(false);
    expect(settings.enableShortcutSidePanel).toBe(true);
  });

  it('should save and retrieve workspaces and notes', async () => {
    const mockWs = [
      {
        id: 'ws_1',
        name: 'Work',
        color: '#10b981',
        createdAt: 1000,
        updatedAt: 1000,
        tabs: [],
      },
    ];
    await saveWorkspaces(mockWs);
    const workspaces = await getWorkspaces();
    expect(workspaces.length).toBe(1);
    expect(workspaces[0].name).toBe('Work');

    const mockNotes = [
      {
        id: 'note_1',
        title: 'Meeting Notes',
        content: '# Agenda',
        updatedAt: 1000,
        tags: ['work'],
      },
    ];
    await saveNotes(mockNotes);
    const notes = await getNotes();
    expect(notes.length).toBe(1);
    expect(notes[0].title).toBe('Meeting Notes');
  });
});
