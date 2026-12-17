import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import { SECTION_TEMPLATE_CATALOG } from '../../data/cmsDefaults';
import { fetchCollectionAdmin, saveCmsPage } from '../../services/cmsService';
import { CmsPageRecord, PageSectionBlock, SectionType } from '../../types/cms';
import { CmsSectionRenderer } from '../cms/CmsDynamicPage';

interface PageBuilderModuleProps {
  initialPageId?: string | null;
}

export const PageBuilderModule: React.FC<PageBuilderModuleProps> = ({
  initialPageId,
}) => {
  const { profile } = useAuth();
  const { refreshCms } = useCms();

  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<string>('');
  const [sections, setSections] = useState<PageSectionBlock[]>([]);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadPages = useCallback(async () => {
    const list = await fetchCollectionAdmin<CmsPageRecord>('cmsPages', 100);
    const sorted = list.sort((a, b) => a.slug.localeCompare(b.slug));
    setPages(sorted);
    const target =
      (initialPageId && sorted.find((p) => p.id === initialPageId)) ||
      sorted.find((p) => p.id === selectedPageId) ||
      sorted[0];
    if (target) {
      setSelectedPageId(target.id);
      setSections(target.sections || []);
      setActiveSectionId(target.sections?.[0]?.id ?? null);
    }
  }, [initialPageId, selectedPageId]);

  useEffect(() => {
    void loadPages();
  }, [loadPages]);

  const activePage = pages.find((p) => p.id === selectedPageId) ?? null;
  const activeSection = sections.find((s) => s.id === activeSectionId) ?? null;

  const selectPage = (id: string) => {
    setSelectedPageId(id);
    const found = pages.find((p) => p.id === id);
    const nextSections = found?.sections || [];
    setSections(nextSections);
    setActiveSectionId(nextSections[0]?.id ?? null);
    setNotice(null);
  };

  const addSection = (type: SectionType) => {
    const tpl = SECTION_TEMPLATE_CATALOG.find((t) => t.type === type);
    if (!tpl) return;
    const block: PageSectionBlock = {
      ...tpl.defaultBlock,
      id: `sec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      items: tpl.defaultBlock.items.map((item) => ({ ...item })),
    };
    setSections((prev) => [...prev, block]);
    setActiveSectionId(block.id);
  };

  const updateSection = (id: string, patch: Partial<PageSectionBlock>) => {
    setSections((prev) =>
      prev.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)),
    );
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setSections(copy);
  };

  const handleDropOn = (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const copy = [...sections];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(targetIdx, 0, moved);
    setSections(copy);
    setDragIndex(null);
  };

  const duplicateSection = (sec: PageSectionBlock) => {
    const copy: PageSectionBlock = {
      ...sec,
      id: `sec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      heading: `${sec.heading} (Copy)`,
      items: (sec.items || []).map((i) => ({ ...i })),
    };
    setSections((prev) => [...prev, copy]);
    setActiveSectionId(copy.id);
  };

  const removeSection = (id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
    if (activeSectionId === id) setActiveSectionId(null);
  };

  const persistPage = async (status: 'draft' | 'published') => {
    if (!activePage || !profile) return;
    setSaving(true);
    setNotice(null);
    try {
      await saveCmsPage(
        activePage.id,
        {
          title: activePage.title,
          slug: activePage.slug,
          status,
          template: activePage.template,
          excerpt: activePage.excerpt,
          heroTitle: activePage.heroTitle,
          heroSubtitle: activePage.heroSubtitle,
          heroImage: activePage.heroImage,
          sections,
          seo: activePage.seo,
          version: activePage.version || 1,
        },
        profile.role,
        `Page Builder ${status === 'published' ? 'publish' : 'draft save'} (${sections.length} sections)`,
      );
      await refreshCms();
      await loadPages();
      setNotice(
        status === 'published'
          ? `Published "${activePage.title}" live with ${sections.length} sections.`
          : `Saved draft for "${activePage.title}".`,
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save page sections.');
    } finally {
      setSaving(false);
    }
  };

  const previewWidthClass =
    previewViewport === 'mobile'
      ? 'max-w-[390px]'
      : previewViewport === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#173D32]/12 bg-[#FFFFFF] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32]">
            Target Page
          </label>
          <select
            value={selectedPageId}
            onChange={(e) => selectPage(e.target.value)}
            className="border border-[#173D32]/20 bg-[#F8F6EF] px-3 py-2 text-xs font-medium text-[#10291F]"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.slug}) · {p.status}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'edit' ? 'preview' : 'edit')}
            className="inline-flex items-center gap-1.5 border border-[#173D32]/25 px-3.5 py-2 text-xs font-medium text-[#173D32] hover:border-[#173D32]"
          >
            <Eye className="h-3.5 w-3.5 text-[#A88A36]" />
            <span>{viewMode === 'edit' ? 'Live Preview' : 'Back to Editor'}</span>
          </button>

          <button
            type="button"
            disabled={saving || !activePage}
            onClick={() => void persistPage('draft')}
            className="border border-[#173D32]/25 bg-[#F8F6EF] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#173D32] hover:border-[#173D32]"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving || !activePage}
            onClick={() => void persistPage('published')}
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

      {viewMode === 'preview' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2 border border-[#173D32]/12 bg-[#FFFFFF] p-3">
            <button
              type="button"
              onClick={() => setPreviewViewport('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs ${
                previewViewport === 'desktop'
                  ? 'bg-[#173D32] text-[#FFFFFF]'
                  : 'text-[#173D32] hover:bg-[#F8F6EF]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport('tablet')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs ${
                previewViewport === 'tablet'
                  ? 'bg-[#173D32] text-[#FFFFFF]'
                  : 'text-[#173D32] hover:bg-[#F8F6EF]'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" />
              <span>Tablet</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs ${
                previewViewport === 'mobile'
                  ? 'bg-[#173D32] text-[#FFFFFF]'
                  : 'text-[#173D32] hover:bg-[#F8F6EF]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobile</span>
            </button>
          </div>

          <div
            className={`mx-auto overflow-hidden border border-[#173D32]/20 bg-[#F8F6EF] shadow-lg transition-all ${previewWidthClass}`}
          >
            {sections.length === 0 ? (
              <div className="p-16 text-center text-sm text-[#292B28]/65">
                No sections added yet. Switch back to Editor to add blocks.
              </div>
            ) : (
              sections.map((section) => (
                <CmsSectionRenderer
                  key={section.id}
                  section={section}
                  onNavigate={() => {}}
                />
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: 12 Section Templates Palette */}
          <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-4 xl:col-span-3">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
              12 Section Templates
            </p>
            <div className="mt-3 space-y-2">
              {SECTION_TEMPLATE_CATALOG.map((tpl) => (
                <button
                  key={tpl.type}
                  type="button"
                  onClick={() => addSection(tpl.type)}
                  className="flex w-full items-start justify-between gap-2 border border-[#173D32]/12 bg-[#F8F6EF]/60 p-2.5 text-left transition-colors hover:border-[#A88A36] hover:bg-[#FFFFFF]"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#10291F]">{tpl.label}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#292B28]/65">
                      {tpl.description}
                    </p>
                  </div>
                  <Plus className="mt-0.5 h-4 w-4 shrink-0 text-[#A88A36]" />
                </button>
              ))}
            </div>
          </div>

          {/* Center: Drag-and-Drop Section Canvas */}
          <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-4 xl:col-span-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
              Page Structure ({sections.length}) · Drag to Reorder
            </p>
            {sections.length === 0 ? (
              <div className="mt-4 border border-dashed border-[#173D32]/20 bg-[#F8F6EF]/60 p-8 text-center text-xs text-[#292B28]/65">
                Click any section template on the left to build this page layout.
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {sections.map((sec, idx) => {
                  const isSelected = sec.id === activeSectionId;
                  return (
                    <li
                      key={sec.id}
                      draggable
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropOn(idx)}
                      onClick={() => setActiveSectionId(sec.id)}
                      className={`cursor-pointer border p-3 transition-colors ${
                        isSelected
                          ? 'border-[#A88A36] bg-[#F8F6EF]'
                          : 'border-[#173D32]/14 bg-[#FFFFFF] hover:border-[#173D32]/35'
                      } ${!sec.visible ? 'opacity-55' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-[#173D32]/45" />
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A88A36]">
                              {sec.type.replace(/_/g, ' ')}
                            </p>
                            <p className="truncate text-xs font-medium text-[#10291F]">
                              {sec.heading || 'Untitled Section'}
                            </p>
                          </div>
                        </div>

                        <div
                          className="flex shrink-0 items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 text-[#173D32] hover:text-[#A88A36] disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === sections.length - 1}
                            className="p-1 text-[#173D32] hover:text-[#A88A36] disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateSection(sec.id, { visible: !sec.visible })}
                            title={sec.visible ? 'Hide section' : 'Show section'}
                            className="p-1 text-[#173D32] hover:text-[#A88A36]"
                          >
                            {sec.visible ? (
                              <Eye className="h-3.5 w-3.5" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateSection(sec)}
                            title="Duplicate"
                            className="p-1 text-[#173D32] hover:text-[#A88A36]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(sec.id)}
                            title="Delete"
                            className="p-1 text-red-700 hover:text-red-900"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Right: Section Inspector */}
          <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-5 xl:col-span-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
              Section Inspector
            </p>
            {!activeSection ? (
              <p className="mt-6 text-xs text-[#292B28]/60">
                Select a section from the Page Structure column to edit its typography, media, layout, and buttons.
              </p>
            ) : (
              <div className="mt-4 space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                      Background Tone
                    </label>
                    <select
                      value={activeSection.backgroundTone}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          backgroundTone: e.target.value as PageSectionBlock['backgroundTone'],
                        })
                      }
                      className="mt-1 w-full border border-[#173D32]/20 px-2.5 py-2"
                    >
                      <option value="ivory">Warm Ivory (#F8F6EF)</option>
                      <option value="white">Soft White (#FFFFFF)</option>
                      <option value="forest">Forest Green (#173D32)</option>
                      <option value="deep-green">Deep Green (#10291F)</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                      Alignment
                    </label>
                    <select
                      value={activeSection.alignment}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          alignment: e.target.value as PageSectionBlock['alignment'],
                        })
                      }
                      className="mt-1 w-full border border-[#173D32]/20 px-2.5 py-2"
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="split">Split Two-Column</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                    Eyebrow Label
                  </label>
                  <input
                    type="text"
                    value={activeSection.eyebrow}
                    onChange={(e) =>
                      updateSection(activeSection.id, { eyebrow: e.target.value })
                    }
                    className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                    Heading
                  </label>
                  <input
                    type="text"
                    value={activeSection.heading}
                    onChange={(e) =>
                      updateSection(activeSection.id, { heading: e.target.value })
                    }
                    className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                    Subheading
                  </label>
                  <input
                    type="text"
                    value={activeSection.subheading}
                    onChange={(e) =>
                      updateSection(activeSection.id, { subheading: e.target.value })
                    }
                    className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                    Body Copy (blank line separates paragraphs)
                  </label>
                  <textarea
                    rows={4}
                    value={activeSection.body}
                    onChange={(e) =>
                      updateSection(activeSection.id, { body: e.target.value })
                    }
                    className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                      Primary CTA Label
                    </label>
                    <input
                      type="text"
                      value={activeSection.ctaLabel}
                      onChange={(e) =>
                        updateSection(activeSection.id, { ctaLabel: e.target.value })
                      }
                      className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                      Primary CTA URL
                    </label>
                    <input
                      type="text"
                      value={activeSection.ctaHref}
                      onChange={(e) =>
                        updateSection(activeSection.id, { ctaHref: e.target.value })
                      }
                      className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                      Image URL (https:// or /)
                    </label>
                    <input
                      type="text"
                      value={activeSection.imageUrl}
                      onChange={(e) =>
                        updateSection(activeSection.id, { imageUrl: e.target.value })
                      }
                      className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                      Image Alt Text
                    </label>
                    <input
                      type="text"
                      value={activeSection.imageAlt}
                      onChange={(e) =>
                        updateSection(activeSection.id, { imageAlt: e.target.value })
                      }
                      className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                    />
                  </div>
                </div>

                {/* FAQ / Structured Items Editor */}
                {activeSection.type === 'faq_accordion' ||
                activeSection.type === 'custom_content' ? (
                  <div className="border-t border-[#173D32]/12 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold uppercase tracking-[0.12em] text-[#A88A36]">
                        Structured Items ({activeSection.items?.length ?? 0})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(activeSection.id, {
                            items: [
                              ...(activeSection.items || []),
                              { title: 'New Item', detail: 'Add details here.' },
                            ],
                          })
                        }
                        className="text-[#173D32] underline"
                      >
                        + Add Item
                      </button>
                    </div>
                    <div className="mt-2 space-y-2">
                      {(activeSection.items || []).map((item, i) => (
                        <div key={i} className="space-y-1.5 border border-[#173D32]/12 bg-[#F8F6EF]/60 p-2.5">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              const next = [...(activeSection.items || [])];
                              next[i] = { ...next[i], title: e.target.value };
                              updateSection(activeSection.id, { items: next });
                            }}
                            className="w-full border border-[#173D32]/18 bg-[#FFFFFF] px-2 py-1"
                          />
                          <textarea
                            rows={2}
                            value={item.detail}
                            onChange={(e) => {
                              const next = [...(activeSection.items || [])];
                              next[i] = { ...next[i], detail: e.target.value };
                              updateSection(activeSection.id, { items: next });
                            }}
                            className="w-full border border-[#173D32]/18 bg-[#FFFFFF] px-2 py-1"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (activeSection.items || []).filter((_, idx) => idx !== i);
                              updateSection(activeSection.id, { items: next });
                            }}
                            className="text-[11px] text-red-700"
                          >
                            Remove item
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
