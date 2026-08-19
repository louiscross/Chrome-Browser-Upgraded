import React, { useState } from 'react';
import {
  Palette,
  Sliders,
  Shield,
  ShieldAlert,
  ScanText,
  Video,
  Eye,
  FileText,
  Command,
  Moon,
  Cookie,
  Check,
  ChevronDown,
  ChevronUp,
  Settings2,
} from 'lucide-react';
import type { ExtensionSettings, AppTheme } from '../../types/index.ts';

interface SettingsModalProps {
  readonly settings: ExtensionSettings;
  readonly onSaveSettings: (settings: Partial<ExtensionSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onSaveSettings }) => {
  const [sectionsVisible, setSectionsVisible] = useState<Record<'theme' | 'tools' | 'shortcuts', boolean>>({
    theme: true,
    tools: true,
    shortcuts: true,
  });

  const [expandedAdvanced, setExpandedAdvanced] = useState<Record<string, boolean>>({
    cleanUrl: false,
    linkPeek: false,
    cookies: false,
    adBlocker: false,
    imageOcr: false,
    video: false,
    selection: false,
    zen: false,
  });

  const toggleSection = (section: 'theme' | 'tools' | 'shortcuts') => {
    setSectionsVisible((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const toggleAdvanced = (toolKey: string) => {
    setExpandedAdvanced((prev) => ({
      ...prev,
      [toolKey]: !prev[toolKey],
    }));
  };

  const themes: { id: AppTheme; label: string; desc: string; previewBg: string; previewAccent: string }[] = [
    {
      id: 'dark',
      label: 'Midnight Dark',
      desc: 'Clean dark surface palette',
      previewBg: 'bg-[#202124]',
      previewAccent: 'bg-[#8ab4f8]',
    },
    {
      id: 'light',
      label: 'Crisp Light',
      desc: 'Clean bright surface palette',
      previewBg: 'bg-[#ffffff]',
      previewAccent: 'bg-[#1a73e8]',
    },
    {
      id: 'oled',
      label: 'OLED Black',
      desc: 'Pure deep black for OLED displays',
      previewBg: 'bg-[#000000]',
      previewAccent: 'bg-[#8ab4f8]',
    },
    {
      id: 'arc',
      label: 'Custom',
      desc: 'Custom accent & background theme',
      previewBg: settings.customBgMode === 'light' ? 'bg-[#ffffff]' : settings.customBgMode === 'oled' ? 'bg-[#000000]' : 'bg-[#181824]',
      previewAccent: 'bg-[#c084fc]',
    },
  ];

  return (
    <div className="flex flex-col h-full space-y-4 overflow-y-auto pr-0.5 text-xs font-sans">
      {/* 1. Theme & Appearance Section */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => toggleSection('theme')}
          className="flex items-center justify-between w-full font-semibold text-chrome-textPrimary hover:text-chrome-accent transition group"
        >
          <div className="flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-chrome-accent" />
            <span>Appearance & Theme</span>
          </div>
          {sectionsVisible.theme ? (
            <ChevronUp className="w-3.5 h-3.5 text-chrome-textMuted group-hover:text-chrome-accent" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-chrome-textMuted group-hover:text-chrome-accent" />
          )}
        </button>

        {sectionsVisible.theme && (
          <div className="space-y-2 animate-in fade-in duration-150">
            <div className="grid grid-cols-2 gap-2">
              {themes.map((t) => {
                const isSelected = settings.theme === t.id;
                const previewAccentClass =
                  t.id === 'arc' && settings.arcAccentColor
                    ? ''
                    : t.previewAccent;
                return (
                  <button
                    key={t.id}
                    onClick={() => onSaveSettings({ theme: t.id })}
                    className={`p-2.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary ring-1 ring-chrome-accent'
                        : 'bg-chrome-bgCard hover:bg-chrome-bgHover border-chrome-border text-chrome-textMuted'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-3.5 h-3.5 rounded-full ${t.previewBg} border border-chrome-border flex items-center justify-center shadow-sm`}>
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${previewAccentClass}`}
                            style={t.id === 'arc' && settings.arcAccentColor ? { backgroundColor: settings.arcAccentColor } : undefined}
                          />
                        </div>
                        <span className="font-semibold text-xs text-chrome-textPrimary">{t.label}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-chrome-accent" />}
                    </div>
                    <div className="text-[10px] text-chrome-textMuted">{t.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* Custom Theme Color & Background Mode Selector */}
            {settings.theme === 'arc' && (
              <div className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2.5 animate-in fade-in duration-150">
                {/* Secondary Background Tone Selector */}
                <div>
                  <div className="text-[11px] font-semibold text-chrome-textPrimary mb-1.5">
                    Secondary Background Tone:
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => onSaveSettings({ theme: 'arc', customBgMode: 'dark' })}
                      className={`p-1.5 rounded-xl border text-left transition ${
                        (settings.customBgMode || 'dark') === 'dark'
                          ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                          : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                      }`}
                    >
                      <div className="font-semibold text-[10px]">Dark Surface</div>
                      <div className="text-[9px] text-chrome-textMuted">Deep sleek dark</div>
                    </button>

                    <button
                      onClick={() => onSaveSettings({ theme: 'arc', customBgMode: 'light' })}
                      className={`p-1.5 rounded-xl border text-left transition ${
                        settings.customBgMode === 'light'
                          ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                          : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                      }`}
                    >
                      <div className="font-semibold text-[10px]">Light Surface</div>
                      <div className="text-[9px] text-chrome-textMuted">Clean crisp light</div>
                    </button>

                    <button
                      onClick={() => onSaveSettings({ theme: 'arc', customBgMode: 'oled' })}
                      className={`p-1.5 rounded-xl border text-left transition ${
                        settings.customBgMode === 'oled'
                          ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                          : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                      }`}
                    >
                      <div className="font-semibold text-[10px]">Pure Black</div>
                      <div className="text-[9px] text-chrome-textMuted">OLED contrast</div>
                    </button>
                  </div>
                </div>

                {/* Primary Accent Color Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-semibold text-chrome-textPrimary">
                      Primary Accent Color:
                    </span>
                    <span className="text-[10px] font-mono text-chrome-textMuted">
                      {settings.arcAccentColor || '#c084fc'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { name: 'Violet', color: '#c084fc' },
                      { name: 'Classic Blue', color: '#1a73e8' },
                      { name: 'Indigo', color: '#6366f1' },
                      { name: 'Berry Pink', color: '#f43f5e' },
                      { name: 'Sunset Coral', color: '#fb7185' },
                      { name: 'Citrus Orange', color: '#f97316' },
                      { name: 'Mint Emerald', color: '#10b981' },
                      { name: 'Electric Cyan', color: '#06b6d4' },
                      { name: 'Warm Amber', color: '#f59e0b' },
                    ].map((c) => {
                      const isCurrent = (settings.arcAccentColor || '#c084fc').toLowerCase() === c.color.toLowerCase();
                      return (
                        <button
                          key={c.color}
                          onClick={() => onSaveSettings({ theme: 'arc', arcAccentColor: c.color })}
                          style={{ backgroundColor: c.color }}
                          title={c.name}
                          className={`w-5 h-5 rounded-full transition shadow-sm ${
                            isCurrent
                              ? 'ring-2 ring-white ring-offset-2 ring-offset-chrome-bgCard scale-110'
                              : 'opacity-85 hover:opacity-100 hover:scale-105'
                          }`}
                        />
                      );
                    })}

                    {/* Custom Color Input */}
                    <label
                      title="Choose custom hex color"
                      className="w-5 h-5 rounded-full border border-dashed border-chrome-border flex items-center justify-center cursor-pointer hover:border-chrome-accent transition relative overflow-hidden shrink-0"
                    >
                      <div
                        className="w-full h-full rounded-full"
                        style={{ backgroundColor: settings.arcAccentColor || '#c084fc' }}
                      />
                      <input
                        type="color"
                        value={settings.arcAccentColor || '#c084fc'}
                        onChange={(e) =>
                          onSaveSettings({ theme: 'arc', arcAccentColor: e.target.value })
                        }
                        className="opacity-0 absolute inset-0 cursor-pointer w-full h-full"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Modular Quality of Life Tools Section */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => toggleSection('tools')}
          className="flex items-center justify-between w-full font-semibold text-chrome-textPrimary hover:text-chrome-accent transition group"
        >
          <div className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-chrome-accent" />
            <span>Modular Quality of Life Tools</span>
          </div>
          {sectionsVisible.tools ? (
            <ChevronUp className="w-3.5 h-3.5 text-chrome-textMuted group-hover:text-chrome-accent" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-chrome-textMuted group-hover:text-chrome-accent" />
          )}
        </button>

        {sectionsVisible.tools && (
          <div className="space-y-2 animate-in fade-in duration-150">
            {/* 1. Clean URL Auto-Stripper */}
            <div className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2">
              <ToggleCard
                icon={<Shield className="w-4 h-4 text-sky-400" />}
                title="Clean URL Auto-Stripper"
                desc="Automatically strip 70+ tracking parameters (utm, fbclid, si) on copy"
                enabled={settings.autoCleanUrlOnCopy}
                onToggle={() =>
                  onSaveSettings({ autoCleanUrlOnCopy: !settings.autoCleanUrlOnCopy })
                }
                isChildCard={true}
              />

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => toggleAdvanced('cleanUrl')}
                  className="flex items-center gap-1 text-[10px] font-semibold text-chrome-textMuted hover:text-chrome-accent transition py-0.5 rounded-lg"
                >
                  <Settings2 className="w-3 h-3 text-chrome-accent" />
                  <span>Advanced Settings</span>
                  {expandedAdvanced.cleanUrl ? (
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  )}
                </button>
              </div>

              {expandedAdvanced.cleanUrl && (
                <div className="pt-2 border-t border-chrome-border space-y-2 pl-2 text-[11px]">
                  <div>
                    <div className="text-[10px] font-semibold text-chrome-textPrimary mb-1">
                      Stripping Depth:
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => onSaveSettings({ cleanUrlMode: 'aggressive' })}
                        className={`p-1.5 rounded-xl border text-left transition ${
                          (settings.cleanUrlMode || 'aggressive') === 'aggressive'
                            ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                            : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                        }`}
                      >
                        <div className="font-semibold text-[10px]">Aggressive (Deep)</div>
                        <div className="text-[9px] text-chrome-textMuted">Clean Amazon ASIN + all tokens</div>
                      </button>

                      <button
                        onClick={() => onSaveSettings({ cleanUrlMode: 'standard' })}
                        className={`p-1.5 rounded-xl border text-left transition ${
                          settings.cleanUrlMode === 'standard'
                            ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                            : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                        }`}
                      >
                        <div className="font-semibold text-[10px]">Standard</div>
                        <div className="text-[9px] text-chrome-textMuted">UTM & social trackers only</div>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-chrome-textPrimary">Preserve media timestamps (t=1m30s)</span>
                    <input
                      type="checkbox"
                      checked={settings.cleanUrlPreserveTimestamps !== false}
                      onChange={(e) => onSaveSettings({ cleanUrlPreserveTimestamps: e.target.checked })}
                      className="accent-chrome-accent rounded cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-chrome-textPrimary">Show confirmation toast on copy</span>
                    <input
                      type="checkbox"
                      checked={settings.cleanUrlShowToast !== false}
                      onChange={(e) => onSaveSettings({ cleanUrlShowToast: e.target.checked })}
                      className="accent-chrome-accent rounded cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 2. Auto-Decline Cookie Banners */}
            <div className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2">
              <ToggleCard
                icon={<Cookie className="w-4 h-4 text-amber-400" />}
                title="Auto-Decline Cookie Banners"
                desc="Automatically decline & reject cookie consent popups across all websites"
                enabled={settings.enableAutoDeclineCookies}
                onToggle={() =>
                  onSaveSettings({ enableAutoDeclineCookies: !settings.enableAutoDeclineCookies })
                }
                isChildCard={true}
              />

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => toggleAdvanced('cookies')}
                  className="flex items-center gap-1 text-[10px] font-semibold text-chrome-textMuted hover:text-chrome-accent transition py-0.5 rounded-lg"
                >
                  <Settings2 className="w-3 h-3 text-chrome-accent" />
                  <span>Advanced Settings</span>
                  {expandedAdvanced.cookies ? (
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  )}
                </button>
              </div>

              {expandedAdvanced.cookies && (
                <div className="pt-2 border-t border-chrome-border space-y-2 pl-2 text-[11px]">
                  <div className="text-[10px] text-chrome-textMuted leading-relaxed">
                    Automated heuristics simulate clicks on &quot;Reject All&quot;, &quot;Decline&quot;, &quot;Only Necessary&quot;, and &quot;Deny&quot; buttons, removing backdrop overlays and unlocking locked scrollbars.
                  </div>
                  <div className="p-1.5 rounded-xl bg-chrome-bgSecondary border border-chrome-border text-[10px] space-y-1">
                    <div className="font-semibold text-chrome-textPrimary">Active Protection Engines:</div>
                    <div className="text-chrome-textMuted">• OneTrust & Cookiebot DOM Busters</div>
                    <div className="text-chrome-textMuted">• TrustArc & Klaro Consent Handlers</div>
                    <div className="text-chrome-textMuted">• GDPR / CCPA Reject All Heuristics</div>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Fast Link Preview */}
            <div className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2">
              <ToggleCard
                icon={<Eye className="w-4 h-4 text-emerald-400" />}
                title="Fast Link Preview"
                desc="Preview links without opening a new tab or leaving the page"
                enabled={settings.enableLinkPeek}
                onToggle={() => onSaveSettings({ enableLinkPeek: !settings.enableLinkPeek })}
                isChildCard={true}
              />

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => toggleAdvanced('linkPeek')}
                  className="flex items-center gap-1 text-[10px] font-semibold text-chrome-textMuted hover:text-chrome-accent transition py-0.5 rounded-lg"
                >
                  <Settings2 className="w-3 h-3 text-chrome-accent" />
                  <span>Advanced Settings</span>
                  {expandedAdvanced.linkPeek ? (
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  )}
                </button>
              </div>

              {expandedAdvanced.linkPeek && (
                <div className="pt-2 border-t border-chrome-border space-y-2.5 pl-2">
                  {/* Trigger Mode */}
                  <div>
                    <div className="text-[11px] font-semibold text-chrome-textPrimary mb-1.5">
                      Trigger Mode:
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => onSaveSettings({ linkPeekTriggerMode: 'shift-hold' })}
                        className={`p-1.5 rounded-xl border text-left transition ${
                          settings.linkPeekTriggerMode === 'shift-hold'
                            ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                            : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                        }`}
                      >
                        <div className="font-semibold text-[10px]">Hold Shift</div>
                        <div className="text-[9px] text-chrome-textMuted">Release to close</div>
                      </button>

                      <button
                        onClick={() => onSaveSettings({ linkPeekTriggerMode: 'shift-toggle' })}
                        className={`p-1.5 rounded-xl border text-left transition ${
                          settings.linkPeekTriggerMode === 'shift-toggle'
                            ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                            : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                        }`}
                      >
                        <div className="font-semibold text-[10px]">Toggle Shift</div>
                        <div className="text-[9px] text-chrome-textMuted">Esc / X to close</div>
                      </button>

                      <button
                        onClick={() => onSaveSettings({ linkPeekTriggerMode: 'always-hover' })}
                        className={`p-1.5 rounded-xl border text-left transition ${
                          settings.linkPeekTriggerMode === 'always-hover'
                            ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                            : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                        }`}
                      >
                        <div className="font-semibold text-[10px]">Always Hover</div>
                        <div className="text-[9px] text-chrome-textMuted">Auto on hover</div>
                      </button>
                    </div>
                  </div>

                  {/* Default Size */}
                  <div>
                    <div className="text-[11px] font-semibold text-chrome-textPrimary mb-1.5">
                      Default Window Size:
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => onSaveSettings({ linkPeekDefaultSize: 'compact' })}
                        className={`py-1 px-2 rounded-xl border text-center text-[10px] font-medium transition ${
                          settings.linkPeekDefaultSize === 'compact'
                            ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                            : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                        }`}
                      >
                        Compact
                      </button>

                      <button
                        onClick={() => onSaveSettings({ linkPeekDefaultSize: 'medium' })}
                        className={`py-1 px-2 rounded-xl border text-center text-[10px] font-medium transition ${
                          settings.linkPeekDefaultSize === 'medium'
                            ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                            : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                        }`}
                      >
                        Medium
                      </button>

                      <button
                        onClick={() => onSaveSettings({ linkPeekDefaultSize: 'large' })}
                        className={`py-1 px-2 rounded-xl border text-center text-[10px] font-medium transition ${
                          settings.linkPeekDefaultSize === 'large'
                            ? 'bg-chrome-accentBg border-chrome-accent text-chrome-textPrimary font-semibold'
                            : 'bg-chrome-bgSecondary border-chrome-border text-chrome-textMuted hover:text-chrome-textPrimary'
                        }`}
                      >
                        Expanded
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4. AdBlocker */}
            <div className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2">
              <ToggleCard
                icon={<ShieldAlert className="w-4 h-4 text-rose-400" />}
                title="AdBlocker"
                desc="Block video ads, intrusive popups, banners, and tracker scripts"
                enabled={settings.enableAdBlocker !== false}
                onToggle={() =>
                  onSaveSettings({ enableAdBlocker: settings.enableAdBlocker === false })
                }
                isChildCard={true}
              />

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => toggleAdvanced('adBlocker')}
                  className="flex items-center gap-1 text-[10px] font-semibold text-chrome-textMuted hover:text-chrome-accent transition py-0.5 rounded-lg"
                >
                  <Settings2 className="w-3 h-3 text-chrome-accent" />
                  <span>Advanced Settings</span>
                  {expandedAdvanced.adBlocker ? (
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  )}
                </button>
              </div>

              {expandedAdvanced.adBlocker && (
                <div className="pt-2 border-t border-chrome-border space-y-2 pl-2 text-[11px]">
                  <div className="text-[10px] text-chrome-textMuted leading-relaxed">
                    Fast native ad-blocking engine targeting banner networks, video pre-rolls, and analytics beacons.
                  </div>
                  <div className="p-2.5 rounded-xl bg-chrome-bgSecondary border border-dashed border-chrome-border text-[10px] text-center text-chrome-textMuted">
                    Filter lists, custom element hiding rules, and site whitelisting options will appear here.
                  </div>
                </div>
              )}
            </div>

            {/* 5. Highlight, Copy, and Translate Text from Image */}
            <div className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2">
              <ToggleCard
                icon={<ScanText className="w-4 h-4 text-emerald-400" />}
                title="Highlight, Copy, and Translate Text from Image"
                desc="On-screen OCR lens to extract, copy, and translate text from any image or video frame"
                enabled={settings.enableImageOcrTranslate !== false}
                onToggle={() =>
                  onSaveSettings({ enableImageOcrTranslate: settings.enableImageOcrTranslate === false })
                }
                isChildCard={true}
              />

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => toggleAdvanced('imageOcr')}
                  className="flex items-center gap-1 text-[10px] font-semibold text-chrome-textMuted hover:text-chrome-accent transition py-0.5 rounded-lg"
                >
                  <Settings2 className="w-3 h-3 text-chrome-accent" />
                  <span>Advanced Settings</span>
                  {expandedAdvanced.imageOcr ? (
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  )}
                </button>
              </div>

              {expandedAdvanced.imageOcr && (
                <div className="pt-2 border-t border-chrome-border space-y-2 pl-2 text-[11px]">
                  <div className="text-[10px] text-chrome-textMuted leading-relaxed">
                    Optical Character Recognition (OCR) extracts text from memes, screenshots, PDF pages, and web graphics.
                  </div>
                  <div className="p-2.5 rounded-xl bg-chrome-bgSecondary border border-dashed border-chrome-border text-[10px] text-center text-chrome-textMuted">
                    Translation target languages, auto-copy to clipboard, and OCR trigger hotkeys will appear here.
                  </div>
                </div>
              )}
            </div>

            {/* 6. Universal Video Power Controller */}
            <div className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2">
              <ToggleCard
                icon={<Video className="w-4 h-4 text-purple-400" />}
                title="Video Speed and Audio Booster Controls"
                desc="Floating HUD on HTML5 videos: 0.5x-4x speed, 300% volume booster, & PiP"
                enabled={settings.enableVideoController}
                onToggle={() =>
                  onSaveSettings({ enableVideoController: !settings.enableVideoController })
                }
                isChildCard={true}
              />

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => toggleAdvanced('video')}
                  className="flex items-center gap-1 text-[10px] font-semibold text-chrome-textMuted hover:text-chrome-accent transition py-0.5 rounded-lg"
                >
                  <Settings2 className="w-3 h-3 text-chrome-accent" />
                  <span>Advanced Settings</span>
                  {expandedAdvanced.video ? (
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  )}
                </button>
              </div>

              {expandedAdvanced.video && (
                <div className="pt-2 border-t border-chrome-border space-y-2 pl-2 text-[11px]">
                  <div className="text-[10px] text-chrome-textMuted leading-relaxed">
                    Controls overlay on hover for any HTML5 video player on YouTube, Twitch, Netflix, and web videos.
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                    <div className="p-1.5 rounded-xl bg-chrome-bgSecondary border border-chrome-border">
                      <span className="font-semibold text-chrome-textPrimary">Speed:</span> 0.5x to 4.0x
                    </div>
                    <div className="p-1.5 rounded-xl bg-chrome-bgSecondary border border-chrome-border">
                      <span className="font-semibold text-chrome-textPrimary">Audio Gain:</span> Up to 300%
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 7. Floating Selection Toolkit */}
            <div className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2">
              <ToggleCard
                icon={<FileText className="w-4 h-4 text-blue-400" />}
                title="Floating Selection Toolkit"
                desc="Highlight text to copy, search, format markdown link, or save note"
                enabled={settings.enableSelectionToolkit}
                onToggle={() =>
                  onSaveSettings({ enableSelectionToolkit: !settings.enableSelectionToolkit })
                }
                isChildCard={true}
              />

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => toggleAdvanced('selection')}
                  className="flex items-center gap-1 text-[10px] font-semibold text-chrome-textMuted hover:text-chrome-accent transition py-0.5 rounded-lg"
                >
                  <Settings2 className="w-3 h-3 text-chrome-accent" />
                  <span>Advanced Settings</span>
                  {expandedAdvanced.selection ? (
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  )}
                </button>
              </div>

              {expandedAdvanced.selection && (
                <div className="pt-2 border-t border-chrome-border space-y-2.5 pl-2 text-[11px]">
                  <div className="text-[10px] text-chrome-textMuted leading-relaxed">
                    Choose which action buttons appear in the floating toolbar when highlighting text:
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-chrome-textPrimary">Search the web</span>
                      <input
                        type="checkbox"
                        checked={settings.selectionShowSearch !== false}
                        onChange={(e) => onSaveSettings({ selectionShowSearch: e.target.checked })}
                        className="accent-chrome-accent rounded cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-chrome-textPrimary">Copy Markdown Quote with citation</span>
                      <input
                        type="checkbox"
                        checked={settings.selectionShowQuote !== false}
                        onChange={(e) => onSaveSettings({ selectionShowQuote: e.target.checked })}
                        className="accent-chrome-accent rounded cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-chrome-textPrimary">Save Highlight to Side Panel Scratchpad</span>
                      <input
                        type="checkbox"
                        checked={settings.selectionShowSaveNote !== false}
                        onChange={(e) => onSaveSettings({ selectionShowSaveNote: e.target.checked })}
                        className="accent-chrome-accent rounded cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-chrome-textPrimary">Copy plain selected text</span>
                      <input
                        type="checkbox"
                        checked={settings.selectionShowCopy !== false}
                        onChange={(e) => onSaveSettings({ selectionShowCopy: e.target.checked })}
                        className="accent-chrome-accent rounded cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 8. Zen Focus Mode */}
            <div className="p-2.5 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2">
              <ToggleCard
                icon={<Moon className="w-4 h-4 text-indigo-400" />}
                title="Zen Focus Mode"
                desc="Dim algorithmic recommendation feeds on YouTube, Reddit & X"
                enabled={settings.enableZenMode}
                onToggle={() => onSaveSettings({ enableZenMode: !settings.enableZenMode })}
                isChildCard={true}
              />

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => toggleAdvanced('zen')}
                  className="flex items-center gap-1 text-[10px] font-semibold text-chrome-textMuted hover:text-chrome-accent transition py-0.5 rounded-lg"
                >
                  <Settings2 className="w-3 h-3 text-chrome-accent" />
                  <span>Advanced Settings</span>
                  {expandedAdvanced.zen ? (
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  )}
                </button>
              </div>

              {expandedAdvanced.zen && (
                <div className="pt-2 border-t border-chrome-border space-y-2 pl-2 text-[11px]">
                  <div className="text-[10px] text-chrome-textMuted leading-relaxed">
                    Distraction blocker dims algorithmic feeds and sidebar recommendations.
                  </div>
                  <div className="p-1.5 rounded-xl bg-chrome-bgSecondary border border-chrome-border text-[10px] space-y-1">
                    <div className="text-chrome-textPrimary font-semibold">Active Filter Domains:</div>
                    <div className="text-chrome-textMuted">• youtube.com (sidebar & home recommendations)</div>
                    <div className="text-chrome-textMuted">• reddit.com (trending & popular noise)</div>
                    <div className="text-chrome-textMuted">• x.com / twitter.com (explore & feed recommendations)</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. Keyboard Shortcuts Section */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => toggleSection('shortcuts')}
          className="flex items-center justify-between w-full font-semibold text-chrome-textPrimary hover:text-chrome-accent transition group"
        >
          <div className="flex items-center gap-1.5">
            <Command className="w-3.5 h-3.5 text-chrome-accent" />
            <span>Keyboard Shortcuts & Hotkeys</span>
          </div>
          {sectionsVisible.shortcuts ? (
            <ChevronUp className="w-3.5 h-3.5 text-chrome-textMuted group-hover:text-chrome-accent" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-chrome-textMuted group-hover:text-chrome-accent" />
          )}
        </button>

        {sectionsVisible.shortcuts && (
          <div className="p-3 bg-chrome-bgCard border border-chrome-border rounded-2xl space-y-2 text-[11px] animate-in fade-in duration-150">
            <ShortcutToggleRow
              modifier="Ctrl"
              letterKey={settings.shortcutKeyCommandPalette || 'K'}
              title="Command Palette Spotlight"
              enabled={settings.enableShortcutCommandPalette}
              onToggle={() =>
                onSaveSettings({
                  enableShortcutCommandPalette: !settings.enableShortcutCommandPalette,
                })
              }
              onKeyChange={(k) => onSaveSettings({ shortcutKeyCommandPalette: k })}
            />

            <ShortcutToggleRow
              modifier="Alt"
              letterKey={settings.shortcutKeySidePanel || 'S'}
              title="Toggle Tab Hub Side Panel"
              enabled={settings.enableShortcutSidePanel}
              onToggle={() =>
                onSaveSettings({
                  enableShortcutSidePanel: !settings.enableShortcutSidePanel,
                })
              }
              onKeyChange={(k) => onSaveSettings({ shortcutKeySidePanel: k })}
            />

            <ShortcutToggleRow
              modifier="Alt"
              letterKey={settings.shortcutKeyCleanUrl || 'C'}
              title="Copy Clean URL"
              enabled={settings.enableShortcutCleanUrl}
              onToggle={() =>
                onSaveSettings({
                  enableShortcutCleanUrl: !settings.enableShortcutCleanUrl,
                })
              }
              onKeyChange={(k) => onSaveSettings({ shortcutKeyCleanUrl: k })}
            />

            <ShortcutToggleRow
              modifier="Alt"
              letterKey={settings.shortcutKeyMarkdownLink || 'M'}
              title="Copy Page as Markdown Link"
              enabled={settings.enableShortcutMarkdownLink}
              onToggle={() =>
                onSaveSettings({
                  enableShortcutMarkdownLink: !settings.enableShortcutMarkdownLink,
                })
              }
              onKeyChange={(k) => onSaveSettings({ shortcutKeyMarkdownLink: k })}
            />

            <ShortcutToggleRow
              modifier="Alt"
              letterKey={settings.shortcutKeySearchSelected || 'G'}
              title="Search Highlighted Text on the Web"
              enabled={settings.enableShortcutSearchSelected}
              onToggle={() =>
                onSaveSettings({
                  enableShortcutSearchSelected: !settings.enableShortcutSearchSelected,
                })
              }
              onKeyChange={(k) => onSaveSettings({ shortcutKeySearchSelected: k })}
            />
          </div>
        )}
      </div>
    </div>
  );
};

interface ToggleCardProps {
  readonly icon: React.ReactNode;
  readonly title: string;
  readonly desc: string;
  readonly enabled: boolean;
  readonly isChildCard?: boolean;
  readonly onToggle: () => void;
}

const ToggleCard: React.FC<ToggleCardProps> = ({
  icon,
  title,
  desc,
  enabled,
  isChildCard,
  onToggle,
}) => (
  <div
    onClick={onToggle}
    className={`flex items-center justify-between p-2.5 rounded-2xl cursor-pointer transition ${
      isChildCard
        ? 'hover:bg-chrome-bgHover'
        : 'bg-chrome-bgCard hover:bg-chrome-bgHover border border-chrome-border'
    }`}
  >
    <div className="flex items-center gap-2.5">
      <div className="p-1.5 rounded-xl bg-chrome-bgSecondary shrink-0 border border-chrome-border">{icon}</div>
      <div>
        <div className="font-semibold text-chrome-textPrimary">{title}</div>
        <div className="text-[10px] text-chrome-textMuted">{desc}</div>
      </div>
    </div>

    <div
      className={`w-9 h-5 flex items-center rounded-full p-1 transition duration-200 shrink-0 ${
        enabled ? 'bg-chrome-accent justify-end' : 'bg-chrome-border justify-start'
      }`}
    >
      <div className="w-3 h-3 rounded-full bg-white shadow-md" />
    </div>
  </div>
);

const ALPHABET = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
];

interface ShortcutToggleRowProps {
  readonly modifier: string;
  readonly letterKey: string;
  readonly title: string;
  readonly enabled: boolean;
  readonly onToggle: () => void;
  readonly onKeyChange: (newKey: string) => void;
}

const ShortcutToggleRow: React.FC<ShortcutToggleRowProps> = ({
  modifier,
  letterKey,
  title,
  enabled,
  onToggle,
  onKeyChange,
}) => (
  <div
    onClick={onToggle}
    className="flex items-center justify-between py-1.5 px-2 rounded-xl cursor-pointer hover:bg-chrome-bgHover transition"
  >
    <div className="flex items-center gap-2.5 min-w-0">
      <div
        className={`w-7 h-4 flex items-center rounded-full p-0.5 transition duration-200 shrink-0 ${
          enabled ? 'bg-chrome-accent justify-end' : 'bg-chrome-border justify-start'
        }`}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-white shadow-sm" />
      </div>
      <span className={`truncate text-xs ${enabled ? 'text-chrome-textPrimary font-medium' : 'text-chrome-textDim line-through opacity-60'}`}>
        {title}
      </span>
    </div>

    <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
      <span className="text-[10px] text-chrome-textMuted font-mono">{modifier} +</span>
      <select
        value={letterKey.toUpperCase()}
        onChange={(e) => onKeyChange(e.target.value)}
        className="px-2 py-0.5 rounded-lg border text-[11px] font-mono font-bold bg-chrome-bgSecondary border-chrome-border text-chrome-accent cursor-pointer outline-none hover:border-chrome-accent focus:ring-1 focus:ring-chrome-accent transition"
      >
        {ALPHABET.map((letter) => (
          <option key={letter} value={letter} className="bg-chrome-bgCard text-chrome-textPrimary">
            {letter}
          </option>
        ))}
      </select>
    </div>
  </div>
);
