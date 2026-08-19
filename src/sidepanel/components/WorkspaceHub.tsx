import React, { useState } from 'react';
import {
  FolderPlus,
  Play,
  Trash2,
  Download,
  Upload,
} from 'lucide-react';
import { createWorkspace, exportWorkspacesAsJson, importWorkspacesFromJson } from '../../services/workspaceManager.ts';
import type { Workspace } from '../../types/index.ts';

interface WorkspaceHubProps {
  readonly workspaces: readonly Workspace[];
  readonly currentTabs: readonly chrome.tabs.Tab[];
  readonly onSaveWorkspace: (workspace: Workspace) => void;
  readonly onDeleteWorkspace: (id: string) => void;
  readonly onImportWorkspaces: (imported: readonly Workspace[]) => void;
}

export const WorkspaceHub: React.FC<WorkspaceHubProps> = ({
  workspaces,
  currentTabs,
  onSaveWorkspace,
  onDeleteWorkspace,
  onImportWorkspaces,
}) => {
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#1a73e8');
  const [isCreating, setIsCreating] = useState(false);

  const colors = ['#1a73e8', '#34a853', '#ea4335', '#fbbc04', '#a142f4', '#24c1e0'];

  const handleSave = () => {
    if (!newWorkspaceName.trim()) return;
    const ws = createWorkspace(newWorkspaceName, currentTabs, selectedColor);
    onSaveWorkspace(ws);
    setNewWorkspaceName('');
    setIsCreating(false);
  };

  const handleRestore = (workspace: Workspace) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      workspace.tabs.forEach((tab) => {
        if (tab.url) {
          chrome.tabs.create({ url: tab.url, pinned: tab.pinned });
        }
      });
    }
  };

  const handleExport = () => {
    const json = exportWorkspacesAsJson(workspaces);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chrome-upgraded-workspaces-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const imported = importWorkspacesFromJson(text);
        onImportWorkspaces(imported);
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Invalid JSON file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col h-full space-y-3">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => setIsCreating((prev) => !prev)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-chrome-accent hover:bg-chrome-accentHover text-chrome-chipText rounded-full text-xs font-semibold shadow-sm transition"
        >
          <FolderPlus className="w-4 h-4" />
          <span>Save Tabs as Workspace ({currentTabs.length})</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={handleExport}
            title="Export Workspaces JSON"
            className="p-1.5 bg-chrome-bgCard hover:bg-chrome-bgHover text-chrome-textMuted hover:text-chrome-textPrimary rounded-full border border-chrome-border transition"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <label
            title="Import Workspaces JSON"
            className="p-1.5 bg-chrome-bgCard hover:bg-chrome-bgHover text-chrome-textMuted hover:text-chrome-textPrimary rounded-full border border-chrome-border cursor-pointer transition flex items-center justify-center"
          >
            <Upload className="w-3.5 h-3.5" />
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>
        </div>
      </div>

      {/* Snapshot Creator Drawer */}
      {isCreating && (
        <div className="p-3 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2.5 shadow-chrome animate-in fade-in duration-100">
          <input
            type="text"
            value={newWorkspaceName}
            onChange={(e) => setNewWorkspaceName(e.target.value)}
            placeholder="Workspace Name (e.g., Q3 Research, Dev Setup)"
            className="w-full px-3 py-1.5 bg-chrome-bgSecondary border border-chrome-border rounded-full text-xs text-chrome-textPrimary placeholder-chrome-textMuted focus:outline-none focus:border-chrome-accent"
            autoFocus
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-4 h-4 rounded-full transition ${
                    selectedColor === c ? 'ring-2 ring-chrome-textPrimary ring-offset-2 ring-offset-chrome-bgCard' : ''
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsCreating(false)}
                className="px-2.5 py-1 text-xs text-chrome-textMuted hover:text-chrome-textPrimary"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-3 py-1 text-xs font-semibold bg-chrome-accent hover:bg-chrome-accentHover text-chrome-chipText rounded-full transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workspace Snapshots List */}
      <div className="flex-1 overflow-y-auto pr-0.5 space-y-2">
        {workspaces.length === 0 ? (
          <div className="text-center py-12 text-chrome-textMuted text-xs">
            No saved workspaces yet. Click "Save Tabs as Workspace" to snapshot your setup!
          </div>
        ) : (
          workspaces.map((ws) => (
            <div
              key={ws.id}
              className="p-3 bg-chrome-bgCard hover:bg-chrome-bgHover border border-chrome-border rounded-2xl space-y-2.5 transition"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                    style={{ backgroundColor: ws.color }}
                  />
                  <span className="text-xs font-semibold text-chrome-textPrimary">{ws.name}</span>
                  <span className="px-2 py-0.5 bg-chrome-bgSecondary text-chrome-textMuted rounded-full text-[10px] font-mono border border-chrome-border">
                    {ws.tabs.length} tabs
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleRestore(ws)}
                    className="flex items-center gap-1 px-2.5 py-1 bg-chrome-accentBg hover:bg-chrome-accent text-chrome-accent hover:text-chrome-chipText rounded-full text-xs font-medium transition"
                    title="Restore all tabs in this workspace"
                  >
                    <Play className="w-3 h-3" />
                    <span>Launch</span>
                  </button>

                  <button
                    onClick={() => onDeleteWorkspace(ws.id)}
                    className="p-1 hover:bg-chrome-bgHover text-chrome-textMuted hover:text-rose-400 rounded-full transition"
                    title="Delete workspace"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Tab previews */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[10px] text-chrome-textMuted">
                {ws.tabs.slice(0, 5).map((tab, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1 px-2 py-0.5 bg-chrome-bgSecondary rounded-full border border-chrome-border truncate max-w-[120px]"
                    title={tab.title}
                  >
                    {tab.favIconUrl && (
                      <img src={tab.favIconUrl} alt="" className="w-3 h-3 rounded-full shrink-0" />
                    )}
                    <span className="truncate">{tab.title}</span>
                  </div>
                ))}
                {ws.tabs.length > 5 && (
                  <span className="text-chrome-textDim font-mono">+{ws.tabs.length - 5} more</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
