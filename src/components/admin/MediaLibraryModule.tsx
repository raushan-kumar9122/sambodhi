import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Film,
  FolderOpen,
  Link2,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  deleteMediaAssetRecord,
  fetchCollectionAdmin,
  registerMediaUrlAsset,
  uploadMediaFileToLibrary,
} from '../../services/cmsService';
import { MediaAssetRecord } from '../../types/cms';

const FOLDERS = ['General', 'Accommodations', 'Dining', 'Experiences', 'Celebrations', 'Branding'];

export const MediaLibraryModule: React.FC = () => {
  const { profile } = useAuth();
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
          ? `${err.message} (If Firebase Storage is not yet enabled in Firebase Console, you can also catalog verified HTTPS or /assets URLs below.)`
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
      const isVideo = /\.(mp4|webm)(\?|$)/i.test(urlValue);
      await registerMediaUrlAsset({
        name: urlName || 'Resort Asset',
        folder: urlFolder,
        category: urlFolder,
        mimeType: isVideo ? 'video/mp4' : 'image/jpeg',
        url: urlValue,
        altText: urlAlt,
        caption: '',
        actorRole: profile.role,
      });
      setUrlName('');
      setUrlValue('');
      setUrlAlt('');
      await loadAssets();
      setNotice('Media URL added to the Sambodhi Media Library.');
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
      <div>
        <h2 className="font-serif text-2xl text-[#10291F]">Media Library</h2>
        <p className="text-xs text-[#292B28]/65">
          Upload images or videos via Firebase Storage, organize by resort folder, and copy verified URLs into pages and managers.
        </p>
      </div>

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
              Drag and drop JPG, PNG, WebP, GIF, MP4, or WebM files here (max 25MB)
            </p>
            <label className="mt-4 inline-flex cursor-pointer items-center gap-2 bg-[#173D32] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F]">
              <span>{uploading ? 'Uploading...' : 'Select Files'}</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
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
            <span>Register Verified Media URL</span>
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
            placeholder="https://... or /assets/..."
            value={urlValue}
            onChange={(e) => setUrlValue(e.target.value)}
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
        <p className="py-10 text-center text-xs text-[#292B28]/60">Loading media library...</p>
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
  );
};
