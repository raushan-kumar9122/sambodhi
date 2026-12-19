import React, { useEffect, useMemo, useState } from 'react';
import {
  Film,
  FolderOpen,
  Image as ImageIcon,
  RotateCcw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  BUNDLED_RESORT_GALLERY_DEFAULTS,
  isDefaultMoodAsset,
} from '../../data/cmsDefaults';
import { isSafePublicUrl, normalizeImageUrlInput } from '../../lib/firebase';
import {
  fetchCollectionAdmin,
  uploadMediaFileToLibrary,
} from '../../services/cmsService';
import { MediaAssetRecord } from '../../types/cms';

interface MediaUrlInputProps {
  label?: string;
  value: string;
  onChange: (nextUrl: string, suggestedAlt?: string) => void;
  defaultUrl?: string;
  folder?: string;
  placeholder?: string;
  allowVideo?: boolean;
  compact?: boolean;
  required?: boolean;
  onNotify?: (msg: string) => void;
}

export const MediaUrlInput: React.FC<MediaUrlInputProps> = ({
  label,
  value,
  onChange,
  defaultUrl,
  folder = 'General',
  placeholder = 'https://..., Google Drive share link, or /assets/...',
  allowVideo = false,
  compact = false,
  required = false,
  onNotify,
}) => {
  const { profile } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [localMsg, setLocalMsg] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [search, setSearch] = useState('');

  const emitNotice = (msg: string) => {
    setLocalMsg(msg);
    if (onNotify) onNotify(msg);
  };

  useEffect(() => {
    if (!pickerOpen) return;
    let active = true;
    const load = async () => {
      setLoadingLibrary(true);
      try {
        const list = await fetchCollectionAdmin<MediaAssetRecord>('mediaAssets', 150);
        if (active) setAssets(list);
      } catch {
        if (active) setAssets([]);
      } finally {
        if (active) setLoadingLibrary(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [pickerOpen]);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((item) => {
      if (!allowVideo && item.mimeType.startsWith('video/')) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q) ||
        item.altText.toLowerCase().includes(q)
      );
    });
  }, [assets, allowVideo, search]);

  const filteredDefaults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return BUNDLED_RESORT_GALLERY_DEFAULTS;
    return BUNDLED_RESORT_GALLERY_DEFAULTS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.alt.toLowerCase().includes(q),
    );
  }, [search]);

  const handleInputChange = (raw: string) => {
    setLocalMsg(null);
    const normalized = normalizeImageUrlInput(raw);
    onChange(normalized);
  };

  const handleDirectUpload = async (file: File | undefined) => {
    if (!file || !profile) return;
    setUploading(true);
    setLocalMsg(null);
    try {
      const uploaded = await uploadMediaFileToLibrary({
        file,
        folder,
        category: folder,
        altText: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
        caption: '',
        actorRole: profile.role,
      });
      onChange(uploaded.url, uploaded.altText);
      emitNotice(`Uploaded "${uploaded.name}" and applied URL.`);
    } catch (err) {
      emitNotice(
        err instanceof Error ? err.message : 'Unable to upload photo.',
      );
    } finally {
      setUploading(false);
    }
  };

  const isVideoValue = allowVideo && /\.(mp4|webm)(\?|$)/i.test(value);
  const canReset = Boolean(defaultUrl && value !== defaultUrl);
  const acceptAttr = allowVideo
    ? 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,video/mp4,video/webm'
    : 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml';

  return (
    <div className="space-y-2 text-xs">
      {label ? (
        <label className="block font-semibold text-[#173D32]">{label}</label>
      ) : null}

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
        {!compact && value && isSafePublicUrl(value) ? (
          <div className="h-14 w-20 shrink-0 overflow-hidden border border-[#173D32]/15 bg-[#10291F]/5">
            {isVideoValue ? (
              <div className="flex h-full w-full items-center justify-center bg-[#10291F] text-[#DFC57B]">
                <Film className="h-5 w-5" />
              </div>
            ) : (
              <img
                src={value}
                alt="Selected preview"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            )}
          </div>
        ) : null}

        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="text"
            required={required}
            placeholder={placeholder}
            value={value}
            onChange={(e) => handleInputChange(e.target.value)}
            onBlur={(e) => {
              const normalized = normalizeImageUrlInput(e.target.value);
              if (normalized !== value) onChange(normalized);
            }}
            className="w-full border border-[#173D32]/20 bg-[#FFFFFF] px-3 py-2 font-mono text-[11.5px] text-[#10291F]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#173D32]/25 bg-[#173D32] px-2.5 py-1.5 text-[11px] font-medium text-[#FFFFFF] hover:bg-[#10291F]">
              <Upload className="h-3 w-3 text-[#DFC57B]" />
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept={acceptAttr}
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleDirectUpload(file);
                }}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 border border-[#173D32]/25 bg-[#F8F6EF] px-2.5 py-1.5 text-[11px] font-medium text-[#173D32] hover:border-[#A88A36]"
            >
              <FolderOpen className="h-3 w-3 text-[#A88A36]" />
              <span>Pick from Library</span>
            </button>

            {canReset && defaultUrl ? (
              <button
                type="button"
                onClick={() => onChange(defaultUrl)}
                className="inline-flex items-center gap-1 border border-[#173D32]/18 bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] text-[#292B28]/75 hover:border-[#A88A36] hover:text-[#10291F]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Default</span>
              </button>
            ) : null}

            {value && !isSafePublicUrl(value) ? (
              <span className="text-[11px] font-medium text-red-700">
                Use https:// or a relative / path
              </span>
            ) : null}
          </div>

          {localMsg ? (
            <p className="text-[11px] text-[#173D32]">{localMsg}</p>
          ) : null}
        </div>
      </div>

      {/* Media Library Picker Modal */}
      {pickerOpen ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#10291F]/65 p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-4xl flex-col border border-[#A88A36]/40 bg-[#FFFFFF] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#173D32]/12 px-5 py-4">
              <div>
                <h4 className="font-serif text-lg text-[#10291F]">
                  Choose Image from Media Library
                </h4>
                <p className="text-[11px] text-[#292B28]/65">
                  Select an uploaded Sambodhi Retreat file, cataloged URL, or resort mood preview.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-1 text-[#173D32] hover:text-[#A88A36]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-[#173D32]/10 bg-[#F8F6EF]/60 px-5 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#173D32]/45" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search uploaded photos by name or folder..."
                  className="w-full border border-[#173D32]/18 bg-[#FFFFFF] py-2 pl-9 pr-3 text-xs"
                />
              </div>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#A88A36]">
                  Uploaded Cloud &amp; Registered Library ({filteredAssets.length})
                </p>
                {loadingLibrary ? (
                  <p className="py-6 text-center text-xs text-[#292B28]/60">
                    Loading uploaded assets...
                  </p>
                ) : filteredAssets.length === 0 ? (
                  <div className="mt-2 border border-dashed border-[#173D32]/20 bg-[#F8F6EF]/50 p-6 text-center text-xs text-[#292B28]/65">
                    No matching uploaded library images yet. Use &ldquo;Upload Photo&rdquo; or paste a link directly.
                  </div>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {filteredAssets.map((asset) => {
                      const isVid = asset.mimeType.startsWith('video/');
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => {
                            onChange(asset.url, asset.altText || asset.name);
                            setPickerOpen(false);
                          }}
                          className="group flex flex-col border border-[#173D32]/15 bg-[#FFFFFF] text-left transition-colors hover:border-[#A88A36]"
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden bg-[#10291F]/8">
                            {isVid ? (
                              <div className="flex h-full items-center justify-center bg-[#10291F] text-[#DFC57B]">
                                <Film className="h-6 w-6" />
                              </div>
                            ) : (
                              <img
                                src={asset.url}
                                alt={asset.altText || asset.name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            )}
                          </div>
                          <div className="p-2.5">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A88A36]">
                              {asset.folder}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] font-medium text-[#10291F]">
                              {asset.name}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#A88A36]">
                  Bundled Resort Mood Previews ({filteredDefaults.length})
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {filteredDefaults.map((item) => (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => {
                        onChange(item.url, item.alt);
                        setPickerOpen(false);
                      }}
                      className="group flex flex-col border border-[#173D32]/15 bg-[#F8F6EF]/50 text-left transition-colors hover:border-[#A88A36]"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#10291F]/8">
                        <img
                          src={item.url}
                          alt={item.alt}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#173D32]/75">
                          <ImageIcon className="h-3 w-3 text-[#A88A36]" />
                          <span>{isDefaultMoodAsset(item.url) ? 'Mood Asset' : 'Asset'}</span>
                        </p>
                        <p className="mt-0.5 truncate text-[11px] font-medium text-[#10291F]">
                          {item.label}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
