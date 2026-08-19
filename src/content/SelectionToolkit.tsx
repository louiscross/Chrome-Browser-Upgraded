import React, { useState } from 'react';
import { Quote, BookOpen, Check, Copy, FileText, Search } from 'lucide-react';
import { formatMarkdownQuote } from '../services/markdownFormatter.ts';
import { getNotes, saveNotes } from '../services/storage.ts';
import { copyToClipboard } from '../services/clipboard.ts';
import type { QuickNote, AppTheme } from '../types/index.ts';

interface SelectionToolkitProps {
  readonly selectedText: string;
  readonly position: { x: number; y: number };
  readonly theme?: AppTheme;
  readonly arcAccentColor?: string;
  readonly customBgMode?: 'dark' | 'light' | 'oled';
  readonly showSearch?: boolean;
  readonly showQuote?: boolean;
  readonly showSaveNote?: boolean;
  readonly showCopy?: boolean;
  readonly onNotify?: (msg: string) => void;
  readonly onClose: () => void;
}

export const SelectionToolkit: React.FC<SelectionToolkitProps> = ({
  selectedText,
  position,
  theme = 'dark',
  arcAccentColor = '#8ab4f8',
  customBgMode = 'dark',
  showSearch = true,
  showQuote = true,
  showSaveNote = true,
  showCopy = true,
  onNotify,
  onClose,
}) => {
  const [copiedAction, setCopiedAction] = useState<string | null>(null);

  const wordCount = selectedText.trim().split(/\s+/).filter(Boolean).length;
  const charCount = selectedText.length;

  const isLight = theme === 'light' || (theme === 'arc' && customBgMode === 'light');
  const isOled = theme === 'oled' || (theme === 'arc' && customBgMode === 'oled');

  const containerBg = isLight ? '#ffffff' : isOled ? '#000000' : '#202124';
  const containerBorder = isLight ? '#cbd5e1' : isOled ? '#333333' : '#484b50';
  const textColor = isLight ? '#1f2937' : '#f1f3f4';
  const textMuted = isLight ? '#6b7280' : '#9aa0a6';
  const dividerColor = isLight ? '#e2e8f0' : isOled ? '#222222' : '#35363a';
  const buttonHoverBg = isLight ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.1)';
  const accent = theme === 'arc' && arcAccentColor ? arcAccentColor : isLight ? '#1a73e8' : '#8ab4f8';

  const handleSearchGoogle = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'SEARCH_SELECTED_TEXT', query: selectedText }).catch(() => {});
    } else {
      window.open(`https://www.google.com/search?q=${encodeURIComponent(selectedText)}`, '_blank');
    }
    onNotify?.('Searching the web in a new tab');
    onClose();
  };

  const handleCopyQuote = async () => {
    const md = formatMarkdownQuote(selectedText, document.title || window.location.href, window.location.href);
    await copyToClipboard(md);
    setCopiedAction('quote');
    onNotify?.('Copied quote with markdown citation!');
    setTimeout(() => {
      setCopiedAction(null);
      onClose();
    }, 900);
  };

  const handleCopyRaw = async () => {
    await copyToClipboard(selectedText);
    setCopiedAction('raw');
    onNotify?.('Copied text to clipboard!');
    setTimeout(() => {
      setCopiedAction(null);
      onClose();
    }, 900);
  };

  const handleSaveToScratchpad = async () => {
    const currentNotes = await getNotes();
    const newNote: QuickNote = {
      id: `note_${Date.now()}`,
      title: document.title.slice(0, 40) || 'Web Highlight',
      content: formatMarkdownQuote(selectedText, document.title || window.location.href, window.location.href),
      updatedAt: Date.now(),
      tags: ['highlight', window.location.hostname || 'web'],
    };

    await saveNotes([newNote, ...currentNotes]);
    setCopiedAction('scratchpad');
    onNotify?.('Saved highlight to Side Panel Scratchpad!');
    setTimeout(() => {
      setCopiedAction(null);
      onClose();
    }, 900);
  };

  return (
    <div
      style={{
        left: `${Math.max(12, Math.min(position.x, window.innerWidth - 390))}px`,
        top: `${Math.max(12, position.y - 48)}px`,
        backgroundColor: containerBg,
        borderColor: containerBorder,
        color: textColor,
        boxShadow: isLight
          ? '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)'
          : '0 20px 35px -5px rgba(0, 0, 0, 0.7), 0 10px 15px -5px rgba(0, 0, 0, 0.5)',
      }}
      className="fixed z-[999999] flex items-center gap-1 px-2 py-1.5 border rounded-2xl text-xs font-sans select-none animate-in fade-in zoom-in-95 duration-100"
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* Word / Char Metric Badge */}
      <div
        style={{ borderRightColor: dividerColor, color: textMuted }}
        className="flex items-center gap-1 pr-1.5 pl-0.5 border-r text-[10px] font-mono shrink-0"
      >
        <FileText className="w-3 h-3" style={{ color: accent }} />
        <span>{wordCount}w</span>
        <span>•</span>
        <span>{charCount}c</span>
      </div>

      {/* 1. Google Search Button */}
      {showSearch && (
        <button
          type="button"
          onClick={handleSearchGoogle}
          style={{ color: textColor }}
          className="flex items-center gap-1 px-2 py-1 rounded-xl transition font-medium hover:opacity-90"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = buttonHoverBg;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          title="Search the web in new tab (Alt+G)"
        >
          <Search className="w-3.5 h-3.5 text-emerald-400" />
          <span>Search</span>
        </button>
      )}

      {/* 2. Markdown Quote Button */}
      {showQuote && (
        <button
          type="button"
          onClick={handleCopyQuote}
          style={{ color: textColor }}
          className="flex items-center gap-1 px-2 py-1 rounded-xl transition font-medium hover:opacity-90"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = buttonHoverBg;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          title="Copy formatted markdown quote with source link"
        >
          {copiedAction === 'quote' ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <Quote className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>Quote</span>
            </>
          )}
        </button>
      )}

      {/* 3. Save Note to Scratchpad Button */}
      {showSaveNote && (
        <button
          type="button"
          onClick={handleSaveToScratchpad}
          style={{ color: textColor }}
          className="flex items-center gap-1 px-2 py-1 rounded-xl transition font-medium hover:opacity-90"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = buttonHoverBg;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          title="Save highlight directly to Side Panel Notes"
        >
          {copiedAction === 'scratchpad' ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">Saved!</span>
            </>
          ) : (
            <>
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Save Note</span>
            </>
          )}
        </button>
      )}

      {/* 4. Copy Plain Text Button */}
      {showCopy && (
        <button
          type="button"
          onClick={handleCopyRaw}
          style={{ color: textMuted }}
          className="p-1.5 rounded-xl transition hover:opacity-100 shrink-0"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = buttonHoverBg;
            e.currentTarget.style.color = textColor;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = textMuted;
          }}
          title="Copy plain selected text"
        >
          {copiedAction === 'raw' ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      )}
    </div>
  );
};
