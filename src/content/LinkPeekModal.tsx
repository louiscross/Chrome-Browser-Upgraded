import React, { useEffect, useState, useRef } from 'react';
import {
  ExternalLink,
  X,
  Globe,
  Copy,
  Check,
  Loader2,
  Maximize2,
  Minimize2,
  Compass,
} from 'lucide-react';
import { cleanUrl, extractDomain } from '../services/urlCleaner.ts';
import { formatMarkdownLink } from '../services/markdownFormatter.ts';
import { copyToClipboard } from '../services/clipboard.ts';
import type { LinkPeekSize, LinkPeekTriggerMode, AppTheme } from '../types/index.ts';

interface LinkPeekModalProps {
  readonly url: string;
  readonly triggerMode?: LinkPeekTriggerMode;
  readonly defaultSize?: LinkPeekSize;
  readonly theme?: AppTheme;
  readonly arcAccentColor?: string;
  readonly onClose: () => void;
}

export const LinkPeekModal: React.FC<LinkPeekModalProps> = ({
  url,
  triggerMode = 'shift-hold',
  defaultSize = 'compact',
  theme = 'dark',
  arcAccentColor = '#c084fc',
  onClose,
}) => {
  const cleaned = cleanUrl(url);
  const domain = extractDomain(cleaned);
  const [size, setSize] = useState<LinkPeekSize>(defaultSize);
  const [copied, setCopied] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleIframeFocus = () => {
    try {
      iframeRef.current?.focus();
    } catch {}
  };

  const handleCopyClean = async () => {
    await copyToClipboard(cleaned);
    setCopied('clean');
    setTimeout(() => setCopied(null), 1500);
  };

  const handleCopyMarkdown = async () => {
    const md = formatMarkdownLink(domain, cleaned);
    await copyToClipboard(md);
    setCopied('md');
    setTimeout(() => setCopied(null), 1500);
  };

  const toggleSize = () => {
    setSize((prev) => {
      if (prev === 'compact') return 'medium';
      if (prev === 'medium') return 'large';
      return 'compact';
    });
  };

  // Dimensions based on size mode
  const sizeClasses =
    size === 'large'
      ? 'w-[920px] max-w-[94vw] h-[640px] max-h-[86vh]'
      : size === 'medium'
      ? 'w-[720px] max-w-[92vw] h-[500px] max-h-[80vh]'
      : 'w-[540px] max-w-[90vw] h-[380px] max-h-[72vh]';

  const isLight = theme === 'light';
  const isArc = theme === 'arc';
  const isOled = theme === 'oled';

  const containerBg = isOled ? '#000000' : isLight ? '#ffffff' : '#202124';
  const headerBg = isOled ? '#0a0a0c' : isLight ? '#f1f3f4' : '#292a2d';
  const footerBg = isOled ? '#000000' : isLight ? '#f8f9fa' : '#1f2023';
  const borderColor = isLight ? '#dadce0' : '#3c4043';
  const textColor = isLight ? '#202124' : '#e8eaed';
  const textMuted = isLight ? '#5f6368' : '#9aa0a6';
  const accentColor = isArc ? arcAccentColor : isLight ? '#1a73e8' : '#8ab4f8';
  const buttonBg = isLight ? '#e8eaed' : '#3c4043';
  const buttonHoverBg = isLight ? '#dadce0' : '#4d5156';

  return (
    <div
      className="fixed inset-0 z-[9999999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[3px] font-sans animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className={`relative ${sizeClasses} shadow-2xl overflow-hidden flex flex-col transition-all duration-200`}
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
          boxShadow: '0 24px 64px -12px rgba(0,0,0,0.6)',
        }}
      >
        {/* Sleek Floating Header */}
        <div
          className="flex items-center justify-between px-4 py-2.5 border-b shrink-0 gap-2 transition-colors"
          style={{ backgroundColor: headerBg, borderColor: borderColor }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0"
              style={{
                backgroundColor: isLight ? 'rgba(26, 115, 232, 0.12)' : 'rgba(138, 180, 248, 0.18)',
                color: isLight ? '#1a73e8' : '#8ab4f8',
                border: `1px solid ${isLight ? 'rgba(26, 115, 232, 0.3)' : 'rgba(138, 180, 248, 0.3)'}`,
              }}
            >
              <Compass className="w-3 h-3" />
              <span>Preview</span>
            </div>
            <span
              className="text-xs truncate font-mono font-medium"
              style={{ color: textColor }}
            >
              {domain}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleCopyClean}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-full transition"
              style={{ backgroundColor: buttonBg, color: textColor }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = buttonHoverBg)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = buttonBg)}
              title="Copy Clean URL"
            >
              {copied === 'clean' ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <Copy className="w-3 h-3 text-sky-400" />
              )}
              <span className="hidden sm:inline">Clean</span>
            </button>

            <button
              onClick={handleCopyMarkdown}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-full transition"
              style={{ backgroundColor: buttonBg, color: textColor }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = buttonHoverBg)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = buttonBg)}
              title="Copy Markdown Link"
            >
              {copied === 'md' ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <Globe className="w-3 h-3 text-purple-400" />
              )}
              <span className="hidden sm:inline">MD</span>
            </button>

            <button
              onClick={toggleSize}
              className="p-1.5 rounded-full transition"
              style={{ backgroundColor: buttonBg, color: textMuted }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = buttonHoverBg;
                e.currentTarget.style.color = textColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = buttonBg;
                e.currentTarget.style.color = textMuted;
              }}
              title={`Current size: ${size}. Click to resize.`}
            >
              {size === 'large' ? (
                <Minimize2 className="w-3.5 h-3.5" style={{ color: accentColor }} />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" style={{ color: accentColor }} />
              )}
            </button>

            <a
              href={cleaned}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 px-3 py-1 text-[11px] font-bold text-white rounded-full shadow transition"
              style={{ backgroundColor: accentColor, color: isLight ? '#ffffff' : '#181824' }}
              title="Open full page in new tab"
            >
              <span>Open</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-black/10 transition"
              style={{ color: textMuted }}
              title="Close Preview (Esc or release Shift)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Content iframe Preview */}
        <div
          onMouseEnter={handleIframeFocus}
          tabIndex={0}
          className="relative flex-1 min-h-0 w-full bg-white overflow-hidden outline-none"
          style={{ flex: '1 1 0%', minHeight: '0', display: 'flex', flexDirection: 'column' }}
        >
          {isLoading && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 z-10 pointer-events-none"
              style={{ backgroundColor: containerBg, color: textMuted }}
            >
              <Loader2 className="w-5 h-5 animate-spin" style={{ color: accentColor }} />
              <span className="text-[11px] font-medium font-mono">Loading {domain}...</span>
            </div>
          )}
          <iframe
            ref={iframeRef}
            src={cleaned}
            tabIndex={0}
            onLoad={() => {
              setIsLoading(false);
              handleIframeFocus();
            }}
            onMouseEnter={handleIframeFocus}
            style={{ width: '100%', height: '100%', border: '0', flex: '1 1 0%', display: 'block' }}
            className="w-full h-full border-0 flex-1 outline-none"
            title="Link Preview"
          />
        </div>

        {/* Clean Footer info bar (no lightning bolt / emoji) */}
        <div
          className="px-4 py-2 border-t text-[10px] flex items-center justify-between shrink-0 font-mono transition-colors"
          style={{ backgroundColor: footerBg, borderColor: borderColor, color: textMuted }}
        >
          <div className="flex items-center gap-1.5 truncate max-w-[70%]">
            <span style={{ color: accentColor }}>
              {triggerMode === 'shift-hold'
                ? 'Release Shift to close'
                : triggerMode === 'always-hover'
                ? 'Move cursor away or Esc to close'
                : 'Press Esc or click outside to close'}
            </span>
          </div>
          <a
            href={cleaned}
            target="_blank"
            rel="noreferrer"
            className="underline truncate max-w-[30%] hover:opacity-80"
            style={{ color: textMuted }}
          >
            {cleaned.replace(/^https?:\/\//, '').slice(0, 32)}...
          </a>
        </div>
      </div>
    </div>
  );
};
