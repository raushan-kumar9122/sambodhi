import React, { useState } from 'react';
import { Palette, RotateCcw, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import { DEFAULT_THEME_SETTINGS, THEME_PRESETS } from '../../data/cmsDefaults';
import { saveSettingDoc } from '../../services/cmsService';
import { ThemeDesignSettings } from '../../types/cms';

const HEADING_FONTS = [
  'Playfair Display',
  'Cormorant Garamond',
  'Lora',
  'Libre Baskerville',
];
const BODY_FONTS = ['Inter', 'Manrope', 'DM Sans', 'Plus Jakarta Sans'];

export const DesignStudioModule: React.FC = () => {
  const { profile } = useAuth();
  const { theme, refreshCms } = useCms();

  const [draft, setDraft] = useState<ThemeDesignSettings>(theme);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const updateColor = (key: keyof ThemeDesignSettings['colors'], value: string) => {
    setDraft((prev) => ({ ...prev, colors: { ...prev.colors, [key]: value } }));
  };

  const handleSave = async (visibility: 'published' | 'draft') => {
    if (!profile) return;
    setSaving(true);
    setNotice(null);
    try {
      const docId = visibility === 'published' ? 'theme' : 'theme_draft';
      await saveSettingDoc(docId, 'theme', visibility, draft, profile.role);
      if (visibility === 'published') {
        await refreshCms();
      }
      setNotice(
        visibility === 'published'
          ? 'Theme published live across the Sambodhi Retreat website.'
          : 'Theme saved privately as draft.',
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save theme.');
    } finally {
      setSaving(false);
    }
  };

  const resetDefaults = () => {
    setDraft(DEFAULT_THEME_SETTINGS);
    setNotice('Loaded default Sambodhi Retreat palette. Click Publish Live to apply.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">Visual Design & Theme Studio</h2>
          <p className="text-xs text-[#292B28]/65">
            Control brand colors, typography, button styles, and layout tokens applied dynamically to the live website.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 border border-[#173D32]/20 bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#173D32]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Default</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave('draft')}
            className="border border-[#173D32]/25 bg-[#F8F6EF] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#173D32]"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave('published')}
            className="inline-flex items-center gap-1.5 bg-[#173D32] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#10291F]"
          >
            <Save className="h-3.5 w-3.5 text-[#DFC57B]" />
            <span>{saving ? 'Publishing...' : 'Publish Live'}</span>
          </button>
        </div>
      </div>

      {notice ? (
        <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs text-[#10291F]">
          {notice}
        </div>
      ) : null}

      {/* Theme Presets */}
      <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
          Curated Hospitality Presets
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.presetName}
              type="button"
              onClick={() => setDraft(preset)}
              className={`border p-3.5 text-left transition-colors ${
                draft.presetName === preset.presetName
                  ? 'border-[#A88A36] bg-[#F8F6EF]'
                  : 'border-[#173D32]/14 hover:border-[#A88A36]/60'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {[
                  preset.colors.primary,
                  preset.colors.secondary,
                  preset.colors.accentGold,
                  preset.colors.backgroundIvory,
                ].map((hex) => (
                  <span
                    key={hex}
                    className="h-4 w-4 border border-black/15"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <p className="mt-2.5 text-xs font-semibold text-[#10291F]">
                {preset.presetName}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Controls Column */}
        <div className="space-y-6 xl:col-span-7">
          {/* Colors */}
          <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-5">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-[#A88A36]" />
              <h3 className="font-serif text-lg text-[#10291F]">Brand Color Palette</h3>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  ['primary', 'Forest Green (Primary)'],
                  ['secondary', 'Deep Green (Secondary)'],
                  ['accentGold', 'Antique Gold (Accent)'],
                  ['backgroundIvory', 'Warm Ivory (Background)'],
                  ['surfaceWhite', 'Card Surface'],
                  ['textCharcoal', 'Charcoal (Body Text)'],
                  ['buttonBg', 'Primary Button Fill'],
                  ['buttonText', 'Primary Button Text'],
                ] as [keyof ThemeDesignSettings['colors'], string][]
              ).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-2 border border-[#173D32]/12 p-2.5">
                  <span className="text-xs font-medium text-[#10291F]">{label}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={draft.colors[key]}
                      onChange={(e) => updateColor(key, e.target.value)}
                      className="h-7 w-7 cursor-pointer border border-[#173D32]/20"
                    />
                    <input
                      type="text"
                      value={draft.colors[key]}
                      onChange={(e) => updateColor(key, e.target.value)}
                      className="w-20 border border-[#173D32]/18 px-2 py-1 font-mono text-[11px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Typography */}
          <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-5">
            <h3 className="font-serif text-lg text-[#10291F]">Typography System</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
              <div>
                <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                  Heading Font
                </label>
                <select
                  value={draft.typography.headingFont}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      typography: { ...draft.typography, headingFont: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full border border-[#173D32]/20 px-2.5 py-2"
                >
                  {HEADING_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                  Body Font
                </label>
                <select
                  value={draft.typography.bodyFont}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      typography: { ...draft.typography, bodyFont: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full border border-[#173D32]/20 px-2.5 py-2"
                >
                  {BODY_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                  Navigation Font
                </label>
                <select
                  value={draft.typography.navFont}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      typography: { ...draft.typography, navFont: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full border border-[#173D32]/20 px-2.5 py-2"
                >
                  {BODY_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Buttons & Global Layout */}
          <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-5">
            <h3 className="font-serif text-lg text-[#10291F]">Buttons & Layout Geometry</h3>
            <div className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
              <div>
                <label className="font-semibold text-[#173D32]">Button Radius (px)</label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  value={draft.buttons.borderRadiusPx}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      buttons: { ...draft.buttons, borderRadiusPx: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full border border-[#173D32]/20 px-2.5 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#173D32]">Card Radius (px)</label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  value={draft.layout.cardRadiusPx}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      layout: { ...draft.layout, cardRadiusPx: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full border border-[#173D32]/20 px-2.5 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#173D32]">Max Container (px)</label>
                <input
                  type="number"
                  min={1024}
                  max={1680}
                  step={20}
                  value={draft.layout.maxContainerWidthPx}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      layout: {
                        ...draft.layout,
                        maxContainerWidthPx: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 w-full border border-[#173D32]/20 px-2.5 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-[#173D32]">Section Spacing (px)</label>
                <input
                  type="number"
                  min={48}
                  max={144}
                  step={8}
                  value={draft.layout.sectionSpacingPx}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      layout: {
                        ...draft.layout,
                        sectionSpacingPx: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 w-full border border-[#173D32]/20 px-2.5 py-2"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Preview Panel */}
        <div className="xl:col-span-5">
          <div className="sticky top-24 border border-[#173D32]/14 bg-[#FFFFFF] p-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
              Real-Time Brand Preview
            </p>
            <div
              className="mt-4 border p-6"
              style={{
                backgroundColor: draft.colors.backgroundIvory,
                color: draft.colors.textCharcoal,
                borderColor: `${draft.colors.primary}25`,
              }}
            >
              <p
                className="text-[10.5px] font-semibold uppercase tracking-[0.24em]"
                style={{ color: draft.colors.accentGold }}
              >
                Sambodhi Retreat
              </p>
              <h4
                className="mt-2 text-2xl leading-snug"
                style={{
                  fontFamily: `"${draft.typography.headingFont}", serif`,
                  color: draft.colors.secondary,
                }}
              >
                Architecture Shaped by Stillness
              </h4>
              <p
                className="mt-3 text-sm leading-relaxed opacity-80"
                style={{ fontFamily: `"${draft.typography.bodyFont}", sans-serif` }}
              >
                Restful cottages, calm poolside horizons, and welcoming hospitality in Gobindpur, Dhanbad.
              </p>

              <div
                className="mt-5 border p-4"
                style={{
                  backgroundColor: draft.colors.surfaceWhite,
                  borderRadius: `${draft.layout.cardRadiusPx}px`,
                  borderColor: `${draft.colors.primary}20`,
                }}
              >
                <p className="text-xs font-semibold" style={{ color: draft.colors.primary }}>
                  Tree Cottages · Signature Stay
                </p>
                <p className="mt-1 text-xs opacity-75">
                  Elevated timber-accented retreats surrounded by mature foliage.
                </p>
                <button
                  type="button"
                  className="mt-4 inline-flex items-center px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em]"
                  style={{
                    backgroundColor: draft.colors.buttonBg,
                    color: draft.colors.buttonText,
                    borderRadius: `${draft.buttons.borderRadiusPx}px`,
                    textTransform: draft.buttons.uppercase ? 'uppercase' : 'none',
                  }}
                >
                  Reserve Your Stay
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
