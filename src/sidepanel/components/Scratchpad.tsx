import React, { useState } from 'react';
import { Plus, Trash2, Copy, Check, FileText } from 'lucide-react';
import type { QuickNote } from '../../types/index.ts';

interface ScratchpadProps {
  readonly notes: readonly QuickNote[];
  readonly onSaveNotes: (notes: readonly QuickNote[]) => void;
}

export const Scratchpad: React.FC<ScratchpadProps> = ({ notes, onSaveNotes }) => {
  const [activeNoteId, setActiveNoteId] = useState<string | null>(notes[0]?.id || null);
  const [copied, setCopied] = useState<boolean>(false);

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const handleCreateNote = () => {
    const newNote: QuickNote = {
      id: `note_${Date.now()}`,
      title: 'New Note',
      content: '',
      updatedAt: Date.now(),
      tags: ['notes'],
    };
    onSaveNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const handleUpdateContent = (newContent: string) => {
    if (!activeNote) return;
    const lines = newContent.split('\n');
    const firstLine = lines[0]?.replace(/^#*\s*/, '').slice(0, 30) || 'Untitled Note';

    const updated = notes.map((n) =>
      n.id === activeNote.id
        ? {
            ...n,
            title: firstLine,
            content: newContent,
            updatedAt: Date.now(),
          }
        : n
    );

    onSaveNotes(updated);
  };

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    onSaveNotes(updated);
    if (activeNoteId === id) {
      setActiveNoteId(updated[0]?.id || null);
    }
  };

  const handleCopy = async () => {
    if (!activeNote) return;
    await navigator.clipboard.writeText(activeNote.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const wordCount = activeNote?.content.trim().split(/\s+/).filter(Boolean).length || 0;
  const charCount = activeNote?.content.length || 0;

  return (
    <div className="flex flex-col h-full space-y-3">
      {/* Action Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleCreateNote}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-chrome-accent hover:bg-chrome-accentHover text-chrome-chipText rounded-full text-xs font-semibold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>New Note</span>
        </button>

        {activeNote && (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-chrome-textMuted">
              {wordCount}w • {charCount}c
            </span>

            <button
              onClick={handleCopy}
              className="p-1.5 bg-chrome-bgCard hover:bg-chrome-bgHover text-chrome-textMuted hover:text-chrome-textPrimary rounded-full border border-chrome-border transition"
              title="Copy markdown content"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              onClick={() => handleDeleteNote(activeNote.id)}
              className="p-1.5 hover:bg-chrome-bgHover text-chrome-textMuted hover:text-rose-400 rounded-full transition"
              title="Delete note"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Notes Selector Chips */}
      {notes.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {notes.map((note) => (
            <button
              key={note.id}
              onClick={() => setActiveNoteId(note.id)}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium shrink-0 transition border ${
                activeNote?.id === note.id
                  ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary ring-1 ring-chrome-accent font-semibold'
                  : 'bg-chrome-bgCard border-chrome-border text-chrome-textMuted hover:bg-chrome-bgHover hover:text-chrome-textPrimary'
              }`}
            >
              <FileText className="w-3 h-3 text-chrome-accent" />
              <span className="max-w-[100px] truncate">{note.title}</span>
            </button>
          ))}
        </div>
      )}

      {/* Markdown Textarea */}
      <div className="flex-1 flex flex-col min-h-0 bg-chrome-bgCard border border-chrome-border rounded-2xl overflow-hidden shadow-inner">
        {activeNote ? (
          <textarea
            value={activeNote.content}
            onChange={(e) => handleUpdateContent(e.target.value)}
            placeholder="Type markdown notes, thoughts, or highlights will automatically appear here..."
            className="w-full flex-1 p-3 bg-transparent text-chrome-textPrimary placeholder-chrome-textMuted text-xs font-mono resize-none focus:outline-none leading-relaxed"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-chrome-textMuted text-xs">
            No notes yet. Click "+ New Note" to start writing.
          </div>
        )}
      </div>
    </div>
  );
};
