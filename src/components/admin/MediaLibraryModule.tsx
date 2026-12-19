import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Link2,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import {
  DEFAULT_SITE_MEDIA,
  isDefaultMoodAsset,
  WEBSITE_PHOTO_SLOT_CATALOG,
} from '../../data/cmsDefaults';
import { isSafePublicUrl, normalizeImageUrlInput } from '../../lib/firebase';
import {
  deleteMediaAssetRecord,
  fetchCollectionAdmin,
  fetchSettingDocAdmin,
  registerMediaUrlAsset,
  saveSettingDoc,
  uploadMediaFileToLibrary,
} from '../../services/cmsService';
import { MediaAssetRecord, SiteMediaSettings } from '../../types/cms';
import { MediaUrlInput } from './MediaUrlInput';

const FOLDERS = [
  'General',
  'Accommodations',
  'Dining',
  'Experiences',
  'Celebrations',
  'Branding',
];

const SLOT_PAGE_FILTERS = [
  'All Pages',
  'Homepage',
  'About / Our Story',
  'About / Architecture',
  'Resort Overview',
] as const;

export const MediaLibraryModule: React.FC = () => {
  const { profile } = useAuth();
  const { siteMedia, refreshCms } = useCms();

  const [activeTab, setActiveTab] = useState<'slots' | 'library'>('slots');

  // --- Website Photo Slots State (20 Placements) ---
  const [slotForm, setSlotForm] = useState<SiteMediaSettings>(() => ({
    ...DEFAULT_SITE_MEDIA,
    ...siteMedia,
  }));
  const [pageFilter, setPageFilter] =
    useState<(typeof SLOT_PAGE_FILTERS)[number]>('All Pages');
  const [hasDraftSlots, setHasDraftSlots] = useState(false);
  const [savingSlots, setSavingSlots] = useState(false);
  const [slotNotice, setSlotNotice] = useState<string | null>(null);

  // Sync from published siteMedia unless a saved draft was loaded
  useEffect(() => {
    let active = true;
    const loadSlotDraftOrLive = async () => {
      try {
        const draft = await fetchSettingDocAdmin<SiteMediaSettings>('site_media_draft');
        if (!active) return;
        if (draft) {
          setSlotForm({ ...DEFAULT_SITE_MEDIA, ...siteMedia, ...draft });
          setHasDraftSlots(true);
        } else {
          setSlotForm({ ...DEFAULT_SITE_MEDIA, ...siteMedia });
          setHasDraftSlots(false);
        }
      } catch {
        if (active) {
          setSlotForm({ ...DEFAULT_SITE_MEDIA, ...siteMedia });
        }
      }
    };
    void loadSlotDraftOrLive();
    return () => {
      active = false;
    };
  }, [siteMedia]);

  const filteredSlots = useMemo(() => {
    if (pageFilter === 'All Pages') return WEBSITE_PHOTO_SLOT_CATALOG;
    return WEBSITE_PHOTO_SLOT_CATALOG.filter((s) => s.pageLabel === pageFilter);
  }, [pageFilter]);

  const customSlotCount = useMemo(
    () =>
      WEBSITE_PHOTO_SLOT_CATALOG.filter(
        (s) => !isDefaultMoodAsset(slotForm[s.key]?.url),
      ).length,
    [slotForm],
  );

  const updateSlot = (
    key: keyof SiteMediaSettings,
    patch: Partial<{ url: string; alt: string }>,
  ) => {
    setSlotNotice(null);
    setSlotForm((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        ...patch,
      },
    }));
  };

  const handleSaveSlots = async (mode: 'draft' | 'published') => {
    if (!profile) return;
    setSlotNotice(null);

    // Normalize & validate every slot URL cleanly before writing
    const sanitized = { ...slotForm };
    for (const item of WEBSITE_PHOTO_SLOT_CATALOG) {
      const current = sanitized[item.key] || DEFAULT_SITE_MEDIA[item.key];
      const normalizedUrl = normalizeImageUrlInput(current.url || '');
      if (!normalizedUrl) {
        setSlotNotice(`"${item.label}" cannot be empty. Reset to default or provide an image URL.`);
        return;
      }
      if (!isSafePublicUrl(normalizedUrl)) {
        setSlotNotice(`"${item.label}" URL must start with https:// or /`);
        return;
      }
      sanitized[item.key] = {
        url: normalizedUrl,
        alt: (current.alt || DEFAULT_SITE_MEDIA[item.key].alt).trim().slice(0, 240),
      };
    }

    setSavingSlots(true);
    try {
      if (mode === 'draft') {
        await saveSettingDoc(
          'site_media_draft',
          'site_media',
          'draft',
          sanitized,
          profile.role,
        );
        setSlotForm(sanitized);
        setHasDraftSlots(true);
        setSlotNotice('Website photo slots saved as draft (not published live yet).');
      } else {
        await saveSettingDoc(
          'site_media',
          'site_media',
          'published',
          sanitized,
          profile.role,
        );
        // Keep draft synced with published snapshot so draft doesn't look stale
        await saveSettingDoc(
          'site_media_draft',
          'site_media',
          'draft',
          sanitized,
          profile.role,
        );
        setSlotForm(sanitized);
        setHasDraftSlots(false);
        await refreshCms();
        setSlotNotice(
          'All 20 website photo placements have been published live across Sambodhi Retreat.',
        );
      }
    } catch (err) {
      setSlotNotice(
        err instanceof Error ? err.message : 'Unable to save website photo slots.',
      );
    } finally {
      setSavingSlots(false);
    }
  };

  // --- Cloud Media Library State ---
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [folderFilter, setFolderFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [uploadFolder, setUploadFolder] = useState('General');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Register verified HTTPS or /assets URL
  const [urlName, setUrlName] = useState('');
  const [urlValue, setUrlValue] = useState('');
  const [urlAlt, setUrlAlt] = useState('');
  const [urlFolder, setUrlFolder] = useState('General');

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchCollectionAdmin<MediaAssetRecord>('mediaAssets', 200);
      setAssets(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (folderFilter !== 'All' && a.folder !== folderFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.altText.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [assets, folderFilter, search]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !profile) return;
    setUploading(true);
    setNotice(null);
    let uploadedCount = 0;
    try {
      for (const file of Array.from(files)) {
        await uploadMediaFileToLibrary({
          file,
          folder: uploadFolder,
          category: uploadFolder,
          altText: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
          caption: '',
          actorRole: profile.role,
        });
        uploadedCount += 1;
      }
      await loadAssets();
      setNotice(`Uploaded ${uploadedCount} file(s) to Firebase Storage and Media Library.`);
    } catch (err) {
      setNotice(
        err instanceof Error
          ? `${err.message} (If Firebase Storage is not yet enabled in Firebase Console, you can also catalog verified HTTPS, Google Drive, or /assets URLs below.)`
          : 'Upload failed.',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRegisterUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setNotice(null);
    try {
      const normalized = normalizeImageUrlInput(urlValue);
      const isVideo = /\.(mp4|webm)(\?|$)/i.test(normalized);
      await registerMediaUrlAsset({
        name: urlName || 'Resort Asset',
        folder: urlFolder,
        category: urlFolder,
        mimeType: isVideo ? 'video/mp4' : 'image/jpeg',
        url: normalized,
        altText: urlAlt,
        caption: '',
        actorRole: profile.role,
      });
      setUrlName('');
      setUrlValue('');
      setUrlAlt('');
      await loadAssets();
      setNotice('Media URL normalized and added to the Sambodhi Media Library.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to register URL.');
    }
  };

  const handleCopy = async (asset: MediaAssetRecord) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setNotice(`Asset URL: ${asset.url}`);
    }
  };

  const handleDelete = async (asset: MediaAssetRecord) => {
    if (!profile) return;
    await deleteMediaAssetRecord(asset, profile.role);
    await loadAssets();
    setNotice(`Removed "${asset.name}" from Media Library.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">
            Website Photos &amp; Media Library
          </h2>
          <p className="text-xs text-[#292B28]/65">
            Replace illustrative mood imagery across Homepage, About, and Resort Overview with verified Sambodhi Retreat photographs, or manage Cloud Storage files.
          </p>
        </div>

        {/* Sub-module Switcher */}
        <div className="flex items-center border border-[#173D32]/20 bg-[#FFFFFF] p-1 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('slots')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-medium transition-colors ${
              activeTab === 'slots'
                ? 'bg-[#173D32] text-[#FFFFFF]'
                : 'text-[#173D32] hover:bg-[#F8F6EF]'
            }`}
          >
            <Layers className="h-3.5 w-3.5 text-[#A88A36]" />
            <span>Website Photo Slots (20)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-medium transition-colors ${
              activeTab === 'library'
                ? 'bg-[#173D32] text-[#FFFFFF]'
                : 'text-[#173D32] hover:bg-[#F8F6EF]'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5 text-[#A88A36]" />
            <span>Cloud Media Library ({assets.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'slots' ? (
        <div className="space-y-5">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#173D32]/12 bg-[#FFFFFF] p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {SLOT_PAGE_FILTERS.map((page) => {
                  const count =
                    page === 'All Pages'
                      ? WEBSITE_PHOTO_SLOT_CATALOG.length
                      : WEBSITE_PHOTO_SLOT_CATALOG.filter((s) => s.pageLabel === page)
                          .length;
                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setPageFilter(page)}
                      className={`px-3 py-1.5 text-xs transition-colors ${
                        pageFilter === page
                          ? 'bg-[#173D32] font-medium text-[#FFFFFF]'
                          : 'border border-[#173D32]/15 bg-[#F8F6EF] text-[#173D32] hover:border-[#A88A36]'
                      }`}
                    >
                      {page} ({count})
                    </button>
                  );
                })}
              </div>
              <span className="border-l border-[#173D32]/15 pl-3 text-[11px] text-[#292B28]/70">
                <strong className="text-[#10291F]">{customSlotCount}</strong> /{' '}
                {WEBSITE_PHOTO_SLOT_CATALOG.length} slots using custom photography
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasDraftSlots ? (
                <span className="border border-[#A88A36]/50 bg-[#F8F6EF] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#A88A36]">
                  Draft Loaded
                </span>
              ) : null}
              <button
                type="button"
                disabled={savingSlots}
                onClick={() => void handleSaveSlots('draft')}
                className="border border-[#173D32]/25 bg-[#F8F6EF] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#173D32] hover:border-[#173D32]"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={savingSlots}
                onClick={() => void handleSaveSlots('published')}
                className="inline-flex items-center gap-1.5 bg-[#173D32] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#10291F]"
              >
                <Save className="h-3.5 w-3.5 text-[#DFC57B]" />
                <span>{savingSlots ? 'Publishing...' : 'Publish All Live Photos'}</span>
              </button>
            </div>
          </div>

          {slotNotice ? (
            <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs text-[#10291F]">
              {slotNotice}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredSlots.map((slotMeta) => {
              const current = slotForm[slotMeta.key] || DEFAULT_SITE_MEDIA[slotMeta.key];
              const defaultSlot = DEFAULT_SITE_MEDIA[slotMeta.key];
              const isMood = isDefaultMoodAsset(current.url);

              return (
                <div
                  key={slotMeta.key}
                  className="flex flex-col border border-[#173D32]/12 bg-[#FFFFFF]"
                >
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-[#173D32]/10 bg-[#10291F]/10">
                    {current.url && isSafePublicUrl(current.url) ? (
                      <img
                        src={current.url}
                        alt={current.alt || slotMeta.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                    <div className="absolute left-3 top-3 flex items-center gap-2">
                      <span className="bg-[#10291F]/88 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DFC57B]">
                        {slotMeta.pageLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                          isMood
                            ? 'bg-[#F8F6EF]/95 text-[#292B28]'
                            : 'bg-[#173D32] text-[#FFFFFF]'
                        }`}
                      >
                        <Sparkles className="h-3 w-3 text-[#A88A36]" />
                        <span>{isMood ? 'Illustrative Default' : 'Custom Property Photo'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col space-y-3 p-4 text-xs">
                    <div>
                      <h3 className="font-serif text-lg text-[#10291F]">{slotMeta.label}</h3>
                      <p className="mt-0.5 text-[11.5px] text-[#292B28]/68">
                        {slotMeta.description}
                      </p>
                    </div>

                    <MediaUrlInput
                      compact
                      label="Image URL (https://, Google Drive link, or /assets/...)"
                      value={current.url}
                      defaultUrl={defaultSlot.url}
                      folder="General"
                      onNotify={(msg) => setSlotNotice(msg)}
                      onChange={(nextUrl, suggestedAlt) =>
                        updateSlot(slotMeta.key, {
                          url: nextUrl,
                          ...(suggestedAlt && isMood ? { alt: suggestedAlt } : {}),
                        })
                      }
                    />

                    <div>
                      <label className="block font-semibold text-[#173D32]">
                        Accessible Alt Text
                      </label>
                      <input
                        type="text"
                        value={current.alt}
                        onChange={(e) => updateSlot(slotMeta.key, { alt: e.target.value })}
                        placeholder={defaultSlot.alt}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-xs text-[#10291F]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {notice ? (
            <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs text-[#10291F]">
              {notice}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Drag-and-Drop Storage Upload */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleFiles(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-[#173D32]/25 bg-[#FFFFFF] p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A88A36]">
                  Upload to Cloud Storage
                </p>
                <select
                  value={uploadFolder}
                  onChange={(e) => setUploadFolder(e.target.value)}
                  className="border border-[#173D32]/20 bg-[#F8F6EF] px-2.5 py-1 text-xs"
                >
                  {FOLDERS.map((f) => (
                    <option key={f} value={f}>
                      Folder: {f}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-4 text-center">
                <Upload className="mx-auto h-8 w-8 text-[#A88A36]" strokeWidth={1.5} />
                <p className="mt-2 text-xs text-[#10291F]">
                  Drag and drop JPG, PNG, WebP, GIF, AVIF, SVG, MP4, or WebM files here (max 25MB)
                </p>
                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 bg-[#173D32] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F]">
                  <span>{uploading ? 'Uploading...' : 'Select Files'}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,video/mp4,video/webm"
                    disabled={uploading}
                    onChange={(e) => void handleFiles(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Add Verified URL */}
            <form
              onSubmit={handleRegisterUrl}
              className="space-y-3 border border-[#173D32]/12 bg-[#FFFFFF] p-6 text-xs"
            >
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A88A36]">
                <Link2 className="h-3.5 w-3.5" />
                <span>Register Verified Media or Google Drive URL</span>
              </p>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Asset Title"
                  value={urlName}
                  onChange={(e) => setUrlName(e.target.value)}
                  className="border border-[#173D32]/20 px-3 py-2"
                />
                <select
                  value={urlFolder}
                  onChange={(e) => setUrlFolder(e.target.value)}
                  className="border border-[#173D32]/20 px-3 py-2"
                >
                  {FOLDERS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="https://..., Google Drive link, or /assets/..."
                value={urlValue}
                onChange={(e) => setUrlValue(normalizeImageUrlInput(e.target.value))}
                className="w-full border border-[#173D32]/20 px-3 py-2 font-mono"
              />
              <input
                type="text"
                placeholder="Descriptive Alt Text (accessibility & SEO)"
                value={urlAlt}
                onChange={(e) => setUrlAlt(e.target.value)}
                className="w-full border border-[#173D32]/20 px-3 py-2"
              />
              <button
                type="submit"
                className="bg-[#A88A36] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#10291F] hover:bg-[#173D32] hover:text-[#FFFFFF]"
              >
                Add to Library
              </button>
            </form>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 border border-[#173D32]/12 bg-[#FFFFFF] p-4">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#173D32]/45" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by file name, alt text, or folder..."
                className="w-full border border-[#173D32]/18 bg-[#F8F6EF]/50 py-2 pl-9 pr-3 text-xs"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...FOLDERS].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFolderFilter(f)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs ${
                    folderFilter === f
                      ? 'bg-[#173D32] text-[#FFFFFF]'
                      : 'border border-[#173D32]/15 bg-[#F8F6EF] text-[#173D32]'
                  }`}
                >
                  <FolderOpen className="h-3 w-3" />
                  <span>{f}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Assets Grid */}
          {loading ? (
            <p className="py-10 text-center text-xs text-[#292B28]/60">
              Loading media library...
            </p>
          ) : filtered.length === 0 ? (
            <div className="border border-dashed border-[#173D32]/20 bg-[#FFFFFF] p-12 text-center text-xs text-[#292B28]/65">
              No media assets in this folder yet. Upload files or register a verified URL above.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((asset) => {
                const isVideo = asset.mimeType.startsWith('video/');
                return (
                  <div
                    key={asset.id}
                    className="flex flex-col border border-[#173D32]/12 bg-[#FFFFFF]"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#10291F]/8">
                      {isVideo ? (
                        <div className="flex h-full items-center justify-center bg-[#10291F] text-[#DFC57B]">
                          <Film className="h-8 w-8" />
                        </div>
                      ) : (
                        <img
                          src={asset.url}
                          alt={asset.altText || asset.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-3.5 text-xs">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A88A36]">
                        {asset.folder}
                      </p>
                      <p className="mt-1 truncate font-medium text-[#10291F]">{asset.name}</p>
                      {asset.altText ? (
                        <p className="mt-0.5 truncate text-[11px] text-[#292B28]/65">
                          Alt: {asset.altText}
                        </p>
                      ) : null}
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#173D32]/10 pt-2.5">
                        <button
                          type="button"
                          onClick={() => void handleCopy(asset)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#173D32] hover:text-[#A88A36]"
                        >
                          {copiedId === asset.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy URL</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(asset)}
                          className="text-red-700 hover:text-red-900"
                          title="Delete asset"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
