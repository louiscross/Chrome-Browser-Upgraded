import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { CommandPalette } from './CommandPalette.tsx';
import { LinkPeekModal } from './LinkPeekModal.tsx';
import { SelectionToolkit } from './SelectionToolkit.tsx';
import { VideoController } from './VideoController.tsx';
import { applyZenMode } from './ZenMode.ts';
import { applyCookieConsentBuster } from './CookieConsentBuster.ts';
import { getSettings, DEFAULT_SETTINGS } from '../services/storage.ts';
import { copyToClipboard } from '../services/clipboard.ts';
import { cleanUrl } from '../services/urlCleaner.ts';
import { formatMarkdownLink } from '../services/markdownFormatter.ts';
import {
  isCommandPaletteShortcut,
  isSidePanelToggleShortcut,
  isCleanUrlShortcut,
  isMarkdownLinkShortcut,
  isSearchSelectedShortcut,
} from '../services/shortcutDetector.ts';
import type { ExtensionSettings } from '../types/index.ts';

// Closed Shadow DOM root setup
const ROOT_CONTAINER_ID = 'browser-upgraded-extension-root';

// Run cookie buster immediately on document_start across all frames
getSettings().then((s) => {
  applyCookieConsentBuster(s.enableAutoDeclineCookies);
});

// Listen for real-time setting updates across all frames
if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes.settings?.newValue) {
      const updated = changes.settings.newValue as ExtensionSettings;
      if (updated.enableAutoDeclineCookies !== undefined) {
        applyCookieConsentBuster(updated.enableAutoDeclineCookies);
      }
    }
  });
}

function initializeContentOverlay() {
  // Only mount the UI overlay on the top-level main window
  if (window.self !== window.top) {
    return;
  }

  if (document.getElementById(ROOT_CONTAINER_ID)) return;

  const hostEl = document.createElement('div');
  hostEl.id = ROOT_CONTAINER_ID;
  document.documentElement.appendChild(hostEl);

  const shadowRoot = hostEl.attachShadow({ mode: 'open' });
  const mountPoint = document.createElement('div');
  shadowRoot.appendChild(mountPoint);

  // Inject Tailwind/Globals stylesheet into Shadow DOM
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    *, ::before, ::after { box-sizing: border-box; }
    .fixed { position: fixed; }
    .absolute { position: absolute; }
    .relative { position: relative; }
    .inset-0 { inset: 0px; }
    .flex { display: flex; }
    .flex-1 { flex: 1 1 0%; min-height: 0; }
    .min-h-0 { min-height: 0px; }
    .min-w-0 { min-width: 0px; }
    .hidden { display: none; }
    .flex-col { flex-direction: column; }
    .items-center { align-items: center; }
    .items-start { align-items: flex-start; }
    .justify-center { justify-content: center; }
    .justify-between { justify-content: space-between; }
    .gap-1 { gap: 0.25rem; }
    .gap-1\\.5 { gap: 0.375rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-2\\.5 { gap: 0.625rem; }
    .gap-3 { gap: 0.75rem; }
    .p-1 { padding: 0.25rem; }
    .p-1\\.5 { padding: 0.375rem; }
    .p-2 { padding: 0.5rem; }
    .p-2\\.5 { padding: 0.625rem; }
    .p-3 { padding: 0.75rem; }
    .p-4 { padding: 1rem; }
    .p-6 { padding: 1.5rem; }
    .px-2 { padding-left: 0.5rem; padding-right: 0.5rem; }
    .px-2\\.5 { padding-left: 0.625rem; padding-right: 0.625rem; }
    .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
    .px-4 { padding-left: 1rem; padding-right: 1rem; }
    .py-0\\.5 { padding-top: 0.125rem; padding-bottom: 0.125rem; }
    .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
    .py-1\\.5 { padding-top: 0.375rem; padding-bottom: 0.375rem; }
    .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
    .py-2\\.5 { padding-top: 0.625rem; padding-bottom: 0.625rem; }
    .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
    .py-3\\.5 { padding-top: 0.875rem; padding-bottom: 0.875rem; }
    .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
    .pt-16 { padding-top: 4rem; }
    .pt-20 { padding-top: 5rem; }
    .pt-24 { padding-top: 6rem; }
    .w-full { width: 100%; }
    .max-w-xl { max-width: 36rem; }
    .max-w-2xl { max-width: 42rem; }
    .max-w-4xl { max-width: 56rem; }
    .h-full { height: 100%; }
    .h-4 { height: 1rem; }
    .w-4 { width: 1rem; }
    .h-3\\.5 { height: 0.875rem; }
    .w-3\\.5 { width: 0.875rem; }
    .h-3 { height: 0.75rem; }
    .w-3 { width: 0.75rem; }
    .h-5 { height: 1.25rem; }
    .w-5 { width: 1.25rem; }
    .max-h-\\[54vh\\] { max-height: 54vh; }
    .max-h-\\[65vh\\] { max-height: 65vh; }
    .max-h-\\[72vh\\] { max-height: 72vh; }
    .max-h-\\[80vh\\] { max-height: 80vh; }
    .max-h-\\[86vh\\] { max-height: 86vh; }
    .h-\\[380px\\] { height: 380px; }
    .h-\\[500px\\] { height: 500px; }
    .h-\\[640px\\] { height: 640px; }
    .w-\\[540px\\] { width: 540px; }
    .w-\\[720px\\] { width: 720px; }
    .w-\\[920px\\] { width: 920px; }
    .max-w-\\[70\\%\\] { max-width: 70%; }
    .max-w-\\[30\\%\\] { max-width: 30%; }
    .max-w-\\[90vw\\] { max-width: 90vw; }
    .max-w-\\[92vw\\] { max-width: 92vw; }
    .max-w-\\[94vw\\] { max-width: 94vw; }
    .h-\\[80vh\\] { height: 80vh; }
    .h-\\[82vh\\] { height: 82vh; }
    .h-\\[84vh\\] { height: 84vh; }
    .rounded-xl { border-radius: 0.75rem; }
    .rounded-2xl { border-radius: 1rem; }
    .rounded-3xl { border-radius: 1.5rem; }
    .rounded-\\[24px\\] { border-radius: 24px; }
    .rounded-\\[28px\\] { border-radius: 28px; }
    .rounded-lg { border-radius: 0.5rem; }
    .rounded-md { border-radius: 0.375rem; }
    .rounded-full { border-radius: 9999px; }
    .bg-slate-900 { background-color: #0f172a; }
    .bg-slate-900\\/95 { background-color: rgba(15, 23, 42, 0.95); }
    .bg-slate-900\\/80 { background-color: rgba(15, 23, 42, 0.8); }
    .bg-slate-800 { background-color: #1e293b; }
    .bg-slate-800\\/40 { background-color: rgba(30, 41, 59, 0.4); }
    .bg-slate-800\\/60 { background-color: rgba(30, 41, 59, 0.6); }
    .bg-slate-800\\/80 { background-color: rgba(30, 41, 59, 0.8); }
    .bg-slate-800\\/90 { background-color: rgba(30, 41, 59, 0.9); }
    .bg-slate-800\\/95 { background-color: rgba(30, 41, 59, 0.95); }
    .bg-slate-700\\/60 { background-color: rgba(51, 65, 85, 0.6); }
    .bg-slate-700 { background-color: #334155; }
    .bg-slate-950\\/70 { background-color: rgba(2, 6, 23, 0.7); }
    .bg-slate-950\\/80 { background-color: rgba(2, 6, 23, 0.8); }
    .bg-slate-950\\/90 { background-color: rgba(2, 6, 23, 0.9); }
    .bg-black\\/30 { background-color: rgba(0, 0, 0, 0.3); }
    .bg-black\\/40 { background-color: rgba(0, 0, 0, 0.4); }
    .bg-black\\/60 { background-color: rgba(0, 0, 0, 0.6); }
    .bg-black\\/70 { background-color: rgba(0, 0, 0, 0.7); }
    .bg-black\\/75 { background-color: rgba(0, 0, 0, 0.75); }
    .bg-white { background-color: #ffffff; }
    .bg-sky-500 { background-color: #0ea5e9; }
    .bg-sky-600 { background-color: #0284c7; }
    .bg-sky-500\\/15 { background-color: rgba(14, 165, 233, 0.15); }
    .bg-sky-500\\/20 { background-color: rgba(14, 165, 233, 0.2); }
    .bg-blue-500\\/20 { background-color: rgba(59, 130, 246, 0.2); }
    .bg-amber-500\\/20 { background-color: rgba(245, 158, 11, 0.2); }
    .bg-purple-500\\/20 { background-color: rgba(168, 85, 247, 0.2); }
    .border { border-width: 1px; border-style: solid; }
    .border-b { border-bottom-width: 1px; border-bottom-style: solid; }
    .border-t { border-top-width: 1px; border-top-style: solid; }
    .border-r { border-right-width: 1px; border-right-style: solid; }
    .border-0 { border-width: 0px; }
    .border-slate-700 { border-color: #334155; }
    .border-slate-700\\/40 { border-color: rgba(51, 65, 85, 0.4); }
    .border-slate-700\\/60 { border-color: rgba(51, 65, 85, 0.6); }
    .border-slate-700\\/80 { border-color: rgba(51, 65, 85, 0.8); }
    .border-slate-700\\/90 { border-color: rgba(51, 65, 85, 0.9); }
    .border-slate-800 { border-color: #1e293b; }
    .border-sky-500\\/30 { border-color: rgba(14, 165, 233, 0.3); }
    .border-sky-500\\/40 { border-color: rgba(14, 165, 233, 0.4); }
    .border-transparent { border-color: transparent; }
    .border-white\\/10 { border-color: rgba(255, 255, 255, 0.1); }
    .text-white { color: #ffffff; }
    .text-slate-100 { color: #f1f5f9; }
    .text-slate-200 { color: #e2e8f0; }
    .text-slate-300 { color: #cbd5e1; }
    .text-slate-400 { color: #94a3b8; }
    .text-slate-500 { color: #64748b; }
    .text-sky-400 { color: #38bdf8; }
    .text-emerald-400 { color: #34d399; }
    .text-amber-400 { color: #fbbf24; }
    .text-purple-400 { color: #c084fc; }
    .text-blue-300 { color: #93c5fd; }
    .text-amber-300 { color: #fcd34d; }
    .text-purple-300 { color: #d8b4fe; }
    .font-sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .font-medium { font-weight: 500; }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .text-xs { font-size: 0.75rem; line-height: 1rem; }
    .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
    .text-\\[9px\\] { font-size: 9px; }
    .text-\\[10px\\] { font-size: 10px; }
    .text-\\[11px\\] { font-size: 11px; }
    .shadow { box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1); }
    .shadow-lg { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
    .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); }
    .backdrop-blur { backdrop-filter: blur(8px); }
    .backdrop-blur-sm { backdrop-filter: blur(4px); }
    .backdrop-blur-md { backdrop-filter: blur(12px); }
    .backdrop-blur-xl { backdrop-filter: blur(24px); }
    .backdrop-blur-\\[2px\\] { backdrop-filter: blur(2px); }
    .overflow-hidden { overflow: hidden; }
    .overflow-y-auto { overflow-y: auto; }
    .truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .outline-none { outline: 2px solid transparent; outline-offset: 2px; }
    .cursor-pointer { cursor: pointer; }
    .transition { transition-property: all; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms; }
    .transition-all { transition-property: all; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms; }
    .duration-200 { transition-duration: 200ms; }
    .shrink-0 { flex-shrink: 0; }
    .min-w-0 { min-width: 0px; }
    .space-y-1 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.25rem; }
    .z-\\[999999\\] { z-index: 999999; }
    .z-\\[9999999\\] { z-index: 9999999; }
    .accent-emerald-500 { accent-color: #10b981; }
    .animate-spin { animation: spin 1s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    button { background: transparent; border: none; cursor: pointer; font-family: inherit; }
  `;
  shadowRoot.appendChild(styleEl);

  const root = createRoot(mountPoint);
  root.render(<ContentApp />);
}

const ContentApp: React.FC = () => {
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [peekUrl, setPeekUrl] = useState<string | null>(null);
  const [videoElements, setVideoElements] = useState<HTMLVideoElement[]>([]);
  const [selectionData, setSelectionData] = useState<{
    text: string;
    position: { x: number; y: number };
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);

  // Ref tracking the element currently hovered by mouse and hover debounce timer
  const hoveredAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const hoverTimeoutRef = useRef<number | null>(null);

  // Initial load and real-time live synchronization of settings across all tabs
  useEffect(() => {
    getSettings().then((s) => {
      setSettings(s);
      if (s.enableZenMode) {
        applyZenMode(true, s.zenModeSites);
      }
      applyCookieConsentBuster(s.enableAutoDeclineCookies);
    });

    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      const storageListener = (
        changes: { [key: string]: chrome.storage.StorageChange },
        areaName: string
      ) => {
        if (areaName === 'local' && changes.settings?.newValue) {
          const updated = changes.settings.newValue as ExtensionSettings;
          setSettings(updated);
          if (updated.enableZenMode !== undefined) {
            applyZenMode(updated.enableZenMode, updated.zenModeSites);
          }
          if (updated.enableAutoDeclineCookies !== undefined) {
            applyCookieConsentBuster(updated.enableAutoDeclineCookies);
          }
        }
      };
      chrome.storage.onChanged.addListener(storageListener);
      return () => {
        chrome.storage.onChanged.removeListener(storageListener);
      };
    }
  }, []);

  useEffect(() => {
    // Detect videos on page
    const scanVideos = () => {
      const vids = Array.from(document.querySelectorAll('video'));
      setVideoElements(vids);
    };

    scanVideos();
    const observer = new MutationObserver(scanVideos);
    const targetNode = document.body || document.documentElement;
    if (targetNode) {
      observer.observe(targetNode, { childList: true, subtree: true });
    }

    // Track hovered link
    const handleMouseOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (
        target &&
        target.href &&
        !target.href.startsWith('javascript:') &&
        !target.href.startsWith('#')
      ) {
        hoveredAnchorRef.current = target as HTMLAnchorElement;

        if (!settings.enableLinkPeek) return;

        if (settings.linkPeekTriggerMode === 'always-hover') {
          if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
          hoverTimeoutRef.current = window.setTimeout(() => {
            setPeekUrl(target.href);
          }, 300);
        } else if (e.shiftKey) {
          // If Shift is already held down when hovering onto a link
          setPeekUrl(target.href);
        }
      } else {
        hoveredAnchorRef.current = null;
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
      }

      const target = (e.target as HTMLElement).closest('a');
      const related = e.relatedTarget as HTMLElement | null;
      const relatedAnchor = related ? related.closest('a') : null;

      // Only dismiss if the cursor actually exited the anchor entirely
      if (target && target !== relatedAnchor) {
        hoveredAnchorRef.current = null;

        if (settings.enableLinkPeek && settings.linkPeekTriggerMode === 'always-hover') {
          setPeekUrl(null);
        }
      }
    };

    let lastSidePanelToggleTime = 0;

    // Keyboard Shortcuts with customizable letter keybinds
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Spotlight Command Palette (Ctrl+[Key] / Cmd+[Key])
      if (
        settings.enableShortcutCommandPalette &&
        isCommandPaletteShortcut(e, settings.shortcutKeyCommandPalette || 'K')
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setIsPaletteOpen((prev) => !prev);
        return;
      }

      // 2. Side Panel Toggle (Alt+[Key])
      if (
        settings.enableShortcutSidePanel &&
        isSidePanelToggleShortcut(e, settings.shortcutKeySidePanel || 'S')
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const now = Date.now();
        if (now - lastSidePanelToggleTime > 300) {
          lastSidePanelToggleTime = now;
          if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
            chrome.runtime.sendMessage({ type: 'TOGGLE_SIDEPANEL' }).catch(() => {});
          }
        }
        return;
      }

      // 3. Clean URL Copy (Alt+[Key])
      if (
        settings.enableShortcutCleanUrl &&
        isCleanUrlShortcut(e, settings.shortcutKeyCleanUrl || 'C')
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const cleaned = cleanUrl(window.location.href, {
          mode: settings.cleanUrlMode,
          preserveTimestamps: settings.cleanUrlPreserveTimestamps,
        });
        copyToClipboard(cleaned).then((success) => {
          setToastMessage(success ? 'Clean URL copied to clipboard!' : 'Copied to clipboard');
          setTimeout(() => setToastMessage(null), 2000);
        });
        return;
      }

      // 4. Copy Markdown Link (Alt+[Key])
      if (
        settings.enableShortcutMarkdownLink &&
        isMarkdownLinkShortcut(e, settings.shortcutKeyMarkdownLink || 'M')
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const md = formatMarkdownLink(document.title || window.location.href, window.location.href);
        copyToClipboard(md).then((success) => {
          setToastMessage(success ? 'Markdown link copied!' : 'Copied to clipboard');
          setTimeout(() => setToastMessage(null), 2000);
        });
        return;
      }

      // 5. Search Selected Text on Google (Alt+[Key])
      if (
        settings.enableShortcutSearchSelected &&
        isSearchSelectedShortcut(e, settings.shortcutKeySearchSelected || 'G')
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        performSearchSelected();
        return;
      }

      // 6. Link Peek: Shift key down while over a link
      if (e.key === 'Shift' && settings.enableLinkPeek && hoveredAnchorRef.current) {
        if (settings.linkPeekTriggerMode === 'shift-toggle') {
          // Toggle on/off
          setPeekUrl((prev) => (prev ? null : hoveredAnchorRef.current?.href || null));
        } else {
          setPeekUrl(hoveredAnchorRef.current.href);
        }
      }
    };

    const performSearchSelected = () => {
      let text = window.getSelection()?.toString().trim() || '';
      if (!text && (document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement)) {
        const el = document.activeElement as HTMLInputElement | HTMLTextAreaElement;
        text = el.value.substring(el.selectionStart || 0, el.selectionEnd || 0).trim();
      }
      if (text) {
        if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
          chrome.runtime.sendMessage({ type: 'SEARCH_SELECTED_TEXT', query: text }).catch(() => {});
        } else {
          window.open(`https://www.google.com/search?q=${encodeURIComponent(text)}`, '_blank');
        }
        setToastMessage(`Searching the web for "${text.slice(0, 24)}${text.length > 24 ? '...' : ''}"`);
        setTimeout(() => setToastMessage(null), 2000);
      } else {
        setToastMessage('Highlight text first to search with Alt+G');
        setTimeout(() => setToastMessage(null), 2000);
      }
    };

    // Releasing Shift in 'shift-hold' mode immediately dismisses the Link Peek preview
    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === 'Shift' &&
        settings.enableLinkPeek &&
        settings.linkPeekTriggerMode === 'shift-hold'
      ) {
        setPeekUrl(null);
      }
    };

    // Shift + Click on a link opens Peek Preview instead of navigating away
    const handleClick = (e: MouseEvent) => {
      if (e.shiftKey && settings.enableLinkPeek) {
        const target = (e.target as HTMLElement).closest('a');
        if (
          target &&
          target.href &&
          !target.href.startsWith('javascript:') &&
          !target.href.startsWith('#')
        ) {
          e.preventDefault();
          e.stopPropagation();
          setPeekUrl(target.href);
        }
      }
    };

    // Text Selection for Floating Toolkit
    const handleMouseUp = () => {
      if (!settings.enableSelectionToolkit) return;

      const selection = window.getSelection();
      const text = selection ? selection.toString().trim() : '';

      if (text && text.length > 2) {
        const range = selection?.getRangeAt(0);
        const rect = range?.getBoundingClientRect();
        if (rect) {
          setSelectionData({
            text,
            position: { x: rect.left, y: rect.top + window.scrollY },
          });
        }
      } else {
        setSelectionData(null);
      }
    };

    // Intercept copy events for Auto Tracking Parameter Stripper
    const handleCopy = (e: ClipboardEvent) => {
      if (!settings.autoCleanUrlOnCopy) return;

      const selection = window.getSelection()?.toString().trim() || '';
      if (selection && (selection.startsWith('http://') || selection.startsWith('https://'))) {
        const cleaned = cleanUrl(selection, {
          mode: settings.cleanUrlMode,
          preserveTimestamps: settings.cleanUrlPreserveTimestamps,
        });

        if (cleaned && cleaned !== selection && e.clipboardData) {
          e.preventDefault();
          e.clipboardData.setData('text/plain', cleaned);
          if (settings.cleanUrlShowToast !== false) {
            setToastMessage('Cleaned tracking parameters from copied URL!');
            setTimeout(() => setToastMessage(null), 2000);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    document.addEventListener('mouseover', handleMouseOver, true);
    document.addEventListener('mouseout', handleMouseOut, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('mouseup', handleMouseUp, true);
    document.addEventListener('copy', handleCopy, true);

    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      observer.disconnect();
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
      document.removeEventListener('mouseover', handleMouseOver, true);
      document.removeEventListener('mouseout', handleMouseOut, true);
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('mouseup', handleMouseUp, true);
      document.removeEventListener('copy', handleCopy, true);
    };
  }, [settings]);

  // Handle runtime messages from background script
  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.runtime?.onMessage) return;

    const listener = (message: { type: string; payload?: { text: string; message: string } }) => {
      if (message.type === 'TOGGLE_COMMAND_PALETTE') {
        setIsPaletteOpen((prev) => !prev);
      } else if (message.type === 'TRIGGER_SEARCH_SELECTED') {
        let text = window.getSelection()?.toString().trim() || '';
        if (!text && (document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement)) {
          const el = document.activeElement as HTMLInputElement | HTMLTextAreaElement;
          text = el.value.substring(el.selectionStart || 0, el.selectionEnd || 0).trim();
        }
        if (text) {
          chrome.runtime?.sendMessage({ type: 'SEARCH_SELECTED_TEXT', query: text });
          setToastMessage(`Searching the web for "${text.slice(0, 24)}${text.length > 24 ? '...' : ''}"`);
          setTimeout(() => setToastMessage(null), 2000);
        }
      } else if (message.type === 'COPY_TO_CLIPBOARD' && message.payload) {
        copyToClipboard(message.payload.text).then((success) => {
          setToastMessage(success ? (message.payload?.message || 'Copied!') : 'Copied to clipboard');
          setTimeout(() => setToastMessage(null), 2000);
        });
      }
    };

    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  return (
    <>
      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />

      {peekUrl && (
        <LinkPeekModal
          url={peekUrl}
          triggerMode={settings.linkPeekTriggerMode}
          defaultSize={settings.linkPeekDefaultSize}
          theme={settings.theme}
          arcAccentColor={settings.arcAccentColor}
          onClose={() => setPeekUrl(null)}
        />
      )}

      {selectionData && (
        <SelectionToolkit
          selectedText={selectionData.text}
          position={selectionData.position}
          theme={settings.theme}
          arcAccentColor={settings.arcAccentColor}
          customBgMode={settings.customBgMode}
          showSearch={settings.selectionShowSearch !== false}
          showQuote={settings.selectionShowQuote !== false}
          showSaveNote={settings.selectionShowSaveNote !== false}
          showCopy={settings.selectionShowCopy !== false}
          onNotify={(msg) => {
            setToastMessage(msg);
            setTimeout(() => setToastMessage(null), 2500);
          }}
          onClose={() => setSelectionData(null)}
        />
      )}

      {settings.enableVideoController &&
        videoElements.map((vid, idx) => (
          <VideoController key={idx} videoElement={vid} />
        ))}

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[999999] px-4 py-2.5 bg-slate-900/95 border border-sky-500/40 text-white text-xs font-semibold rounded-xl shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-2 duration-150">
          ✨ {toastMessage}
        </div>
      )}
    </>
  );
};

// Initialize overlay when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeContentOverlay);
} else {
  initializeContentOverlay();
}
