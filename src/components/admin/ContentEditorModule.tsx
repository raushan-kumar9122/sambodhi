import React, { useCallback, useEffect, useState } from 'react';
import { Heading2, List, Quote, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import { fetchCollectionAdmin, saveCmsPage } from '../../services/cmsService';
import { CmsPageRecord } from '../../types/cms';

export const ContentEditorModule: React.FC = () => {
  const { profile } = useAuth();
  const { refreshCms } = useCms();

  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [sectionIdx, setSectionIdx] = useState(0);
  const [sectionHeading, setSectionHeading] = useState('');
  const [sectionBody, setSectionBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const list = await fetchCollectionAdmin<CmsPageRecord>('cmsPages', 100);
    const sorted = list.sort((a, b) => a.slug.localeCompare(b.slug));
    setPages(sorted);
    const first = sorted.find((p) => p.id === selectedId) || sorted[0];
    if (first) {
      setSelectedId(first.id);
      setHeroTitle(first.heroTitle || '');
      setHeroSubtitle(first.heroSubtitle || '');
      setExcerpt(first.excerpt || '');
      setSectionIdx(0);
      setSectionHeading(first.sections?.[0]?.heading || '');
      setSectionBody(first.sections?.[0]?.body || '');
    }
  }, [selectedId]);

  useEffect(() => {
    void load();
  }, [load]);

  const activePage = pages.find((p) => p.id === selectedId) ?? null;

  const selectPage = (id: string) => {
    setSelectedId(id);
    const found = pages.find((p) => p.id === id);
    if (!found) return;
    setHeroTitle(found.heroTitle || '');
    setHeroSubtitle(found.heroSubtitle || '');
    setExcerpt(found.excerpt || '');
    setSectionIdx(0);
    setSectionHeading(found.sections?.[0]?.heading || '');
    setSectionBody(found.sections?.[0]?.body || '');
    setNotice(null);
  };

  const selectSection = (idx: number) => {
    setSectionIdx(idx);
    const sec = activePage?.sections?.[idx];
    setSectionHeading(sec?.heading || '');
    setSectionBody(sec?.body || '');
  };

  const appendSnippet = (snippet: string) => {
    setSectionBody((prev) => (prev ? `${prev}\n\n${snippet}` : snippet));
  };

  const handleSave = async (publish: boolean) => {
    if (!activePage || !profile) return;
    setSaving(true);
    setNotice(null);
    try {
      const nextSections = [...(activePage.sections || [])];
      if (nextSections[sectionIdx]) {
        nextSections[sectionIdx] = {
          ...nextSections[sectionIdx],
          heading: sectionHeading,
          body: sectionBody,
        };
      }
      await saveCmsPage(
        activePage.id,
        {
          title: activePage.title,
          slug: activePage.slug,
          status: publish ? 'published' : activePage.status,
          template: activePage.template,
          excerpt,
          heroTitle,
          heroSubtitle,
          heroImage: activePage.heroImage,
          sections: nextSections,
          seo: activePage.seo,
          version: activePage.version || 1,
        },
        profile.role,
        publish ? 'Published copy from Content Editor' : 'Saved copy draft from Content Editor',
      );
      await refreshCms();
      await load();
      setNotice(publish ? 'Content published live.' : 'Content draft saved.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">Editorial Content Editor</h2>
          <p className="text-xs text-[#292B28]/65">
            Update headlines, subtitles, and narrative copy across Sambodhi Retreat pages without writing code.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saving || !activePage}
            onClick={() => void handleSave(false)}
            className="border border-[#173D32]/25 bg-[#FFFFFF] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#173D32]"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving || !activePage}
            onClick={() => void handleSave(true)}
            className="inline-flex items-center gap-1.5 bg-[#173D32] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF]"
          >
            <Save className="h-3.5 w-3.5 text-[#DFC57B]" />
            <span>{saving ? 'Saving...' : 'Publish Live'}</span>
          </button>
        </div>
      </div>

      {notice ? (
        <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs text-[#10291F]">
          {notice}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 border border-[#173D32]/12 bg-[#FFFFFF] p-5 text-xs lg:col-span-4">
          <div>
            <label className="font-semibold uppercase tracking-[0.14em] text-[#A88A36]">
              Select Page
            </label>
            <select
              value={selectedId}
              onChange={(e) => selectPage(e.target.value)}
              className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF] px-3 py-2 text-xs font-medium text-[#10291F]"
            >
              {pages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.slug})
                </option>
              ))}
            </select>
          </div>

          {activePage && activePage.sections && activePage.sections.length > 0 ? (
            <div>
              <p className="font-semibold uppercase tracking-[0.14em] text-[#A88A36]">
                Editable Sections
              </p>
              <ul className="mt-2 space-y-1.5">
                {activePage.sections.map((s, idx) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => selectSection(idx)}
                      className={`w-full border px-3 py-2 text-left text-xs ${
                        sectionIdx === idx
                          ? 'border-[#A88A36] bg-[#F8F6EF] font-medium text-[#10291F]'
                          : 'border-[#173D32]/12 hover:border-[#173D32]/30'
                      }`}
                    >
                      {s.heading || s.type}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-[#292B28]/65">
              This page uses a bespoke template. Edit its Hero Headline, Subtitle, and Excerpt on the right, or add sections in Page Builder.
            </p>
          )}
        </div>

        <div className="space-y-4 border border-[#173D32]/12 bg-[#FFFFFF] p-6 text-xs lg:col-span-8">
          <div>
            <label className="font-semibold uppercase tracking-[0.14em] text-[#173D32]">
              Page Hero Headline
            </label>
            <input
              type="text"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="mt-1.5 w-full border border-[#173D32]/20 px-3.5 py-2.5 font-serif text-lg text-[#10291F]"
            />
          </div>

          <div>
            <label className="font-semibold uppercase tracking-[0.14em] text-[#173D32]">
              Page Hero Subtitle
            </label>
            <textarea
              rows={2}
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              className="mt-1.5 w-full border border-[#173D32]/20 px-3.5 py-2 text-sm text-[#10291F]"
            />
          </div>

          <div>
            <label className="font-semibold uppercase tracking-[0.14em] text-[#173D32]">
              Page Summary / Excerpt
            </label>
            <input
              type="text"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="mt-1.5 w-full border border-[#173D32]/20 px-3.5 py-2 text-sm text-[#10291F]"
            />
          </div>

          {activePage && activePage.sections && activePage.sections[sectionIdx] ? (
            <div className="space-y-3 border-t border-[#173D32]/12 pt-5">
              <p className="font-semibold uppercase tracking-[0.16em] text-[#A88A36]">
                Active Section Editorial Copy
              </p>
              <input
                type="text"
                value={sectionHeading}
                onChange={(e) => setSectionHeading(e.target.value)}
                placeholder="Section Heading"
                className="w-full border border-[#173D32]/20 px-3.5 py-2 font-serif text-base"
              />
              <div className="flex flex-wrap items-center gap-2 border border-[#173D32]/15 bg-[#F8F6EF] p-2">
                <button
                  type="button"
                  onClick={() => appendSnippet('Key Highlight — Describe the experience clearly.')}
                  className="inline-flex items-center gap-1 border border-[#173D32]/15 bg-[#FFFFFF] px-2.5 py-1 text-[11px]"
                >
                  <Heading2 className="h-3.5 w-3.5 text-[#A88A36]" />
                  <span>Insert Highlight</span>
                </button>
                <button
                  type="button"
                  onClick={() => appendSnippet('• First hospitality detail\n• Second detail')}
                  className="inline-flex items-center gap-1 border border-[#173D32]/15 bg-[#FFFFFF] px-2.5 py-1 text-[11px]"
                >
                  <List className="h-3.5 w-3.5 text-[#A88A36]" />
                  <span>Bullet List</span>
                </button>
                <button
                  type="button"
                  onClick={() => appendSnippet('“An unhurried retreat framed by calm greenery.”')}
                  className="inline-flex items-center gap-1 border border-[#173D32]/15 bg-[#FFFFFF] px-2.5 py-1 text-[11px]"
                >
                  <Quote className="h-3.5 w-3.5 text-[#A88A36]" />
                  <span>Editorial Quote</span>
                </button>
              </div>
              <textarea
                rows={8}
                value={sectionBody}
                onChange={(e) => setSectionBody(e.target.value)}
                placeholder="Write structured editorial paragraphs separated by blank lines..."
                className="w-full border border-[#173D32]/20 p-3.5 text-sm leading-relaxed text-[#10291F]"
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
