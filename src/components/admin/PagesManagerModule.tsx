import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Blocks,
  Copy,
  History,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import {
  deleteCmsDocument,
  fetchCollectionAdmin,
  fetchPageRevisions,
  saveCmsPage,
} from '../../services/cmsService';
import { CmsPageRecord, CmsPageRevisionRecord, PageStatus } from '../../types/cms';

interface PagesManagerModuleProps {
  onOpenInBuilder: (pageId: string) => void;
}

const EMPTY_PAGE: Omit<CmsPageRecord, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'> = {
  title: '',
  slug: '/new-page',
  status: 'draft',
  template: 'builder',
  excerpt: '',
  heroTitle: '',
  heroSubtitle: '',
  heroImage: '',
  sections: [],
  seo: {
    metaTitle: '',
    metaDescription: '',
    ogImage: '/assets/aistudio/logosam_fa20e589.jpg',
    canonicalUrl: '',
    noIndex: false,
    keywords: '',
  },
  version: 1,
};

export const PagesManagerModule: React.FC<PagesManagerModuleProps> = ({
  onOpenInBuilder,
}) => {
  const { profile, isAdmin } = useAuth();
  const { refreshCms } = useCms();

  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PageStatus>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_PAGE);
  const [showEditor, setShowEditor] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [revisionsPage, setRevisionsPage] = useState<CmsPageRecord | null>(null);
  const [revisions, setRevisions] = useState<CmsPageRevisionRecord[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<CmsPageRecord | null>(null);

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchCollectionAdmin<CmsPageRecord>('cmsPages', 100);
      setPages(list.sort((a, b) => a.slug.localeCompare(b.slug)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPages();
  }, [loadPages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pages.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [pages, search, statusFilter]);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_PAGE);
    setShowEditor(true);
    setNotice(null);
  };

  const openEdit = (page: CmsPageRecord) => {
    setEditingId(page.id);
    setForm({
      title: page.title,
      slug: page.slug,
      status: page.status,
      template: page.template,
      excerpt: page.excerpt,
      heroTitle: page.heroTitle,
      heroSubtitle: page.heroSubtitle,
      heroImage: page.heroImage,
      sections: page.sections || [],
      seo: {
        metaTitle: page.seo?.metaTitle || '',
        metaDescription: page.seo?.metaDescription || '',
        ogImage: page.seo?.ogImage || '',
        canonicalUrl: page.seo?.canonicalUrl || '',
        noIndex: Boolean(page.seo?.noIndex),
        keywords: page.seo?.keywords || '',
      },
      version: page.version || 1,
    });
    setShowEditor(true);
    setNotice(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setNotice(null);
    try {
      await saveCmsPage(editingId, form, profile.role, 'Updated via Pages Manager');
      await refreshCms();
      await loadPages();
      setShowEditor(false);
      setNotice(`Saved "${form.title}" (${form.status}).`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (page: CmsPageRecord) => {
    if (!profile) return;
    await saveCmsPage(
      null,
      {
        title: `${page.title} (Copy)`,
        slug: `${page.slug === '/' ? '/home' : page.slug}-copy`,
        status: 'draft',
        template: 'builder',
        excerpt: page.excerpt,
        heroTitle: page.heroTitle,
        heroSubtitle: page.heroSubtitle,
        heroImage: page.heroImage,
        sections: page.sections || [],
        seo: page.seo,
        version: 1,
      },
      profile.role,
      `Duplicated from ${page.title}`,
    );
    await loadPages();
    setNotice(`Duplicated "${page.title}" as draft.`);
  };

  const handleStatusToggle = async (page: CmsPageRecord, nextStatus: PageStatus) => {
    if (!profile) return;
    await saveCmsPage(
      page.id,
      {
        title: page.title,
        slug: page.slug,
        status: nextStatus,
        template: page.template,
        excerpt: page.excerpt,
        heroTitle: page.heroTitle,
        heroSubtitle: page.heroSubtitle,
        heroImage: page.heroImage,
        sections: page.sections || [],
        seo: page.seo,
        version: page.version || 1,
      },
      profile.role,
      `Changed status to ${nextStatus}`,
    );
    await refreshCms();
    await loadPages();
    setNotice(`Page "${page.title}" is now ${nextStatus}.`);
  };

  const openRevisions = async (page: CmsPageRecord) => {
    setRevisionsPage(page);
    const list = await fetchPageRevisions(page.id);
    setRevisions(list);
  };

  const handleRestoreRevision = async (rev: CmsPageRevisionRecord) => {
    if (!profile || !revisionsPage) return;
    const snap = rev.snapshot as Partial<CmsPageRecord>;
    await saveCmsPage(
      revisionsPage.id,
      {
        title: snap.title || revisionsPage.title,
        slug: snap.slug || revisionsPage.slug,
        status: (snap.status as PageStatus) || 'draft',
        template: snap.template || revisionsPage.template,
        excerpt: snap.excerpt || '',
        heroTitle: snap.heroTitle || '',
        heroSubtitle: snap.heroSubtitle || '',
        heroImage: snap.heroImage || '',
        sections: (snap.sections as CmsPageRecord['sections']) || [],
        seo: (snap.seo as CmsPageRecord['seo']) || revisionsPage.seo,
        version: revisionsPage.version || 1,
      },
      profile.role,
      `Restored snapshot from v${rev.version}`,
    );
    await refreshCms();
    await loadPages();
    setRevisionsPage(null);
    setNotice(`Restored "${revisionsPage.title}" from version ${rev.version}.`);
  };

  const handleDelete = async () => {
    if (!profile || !confirmDelete) return;
    await deleteCmsDocument('cmsPages', confirmDelete.id, confirmDelete.title, profile.role);
    await refreshCms();
    await loadPages();
    setConfirmDelete(null);
    setNotice(`Deleted page "${confirmDelete.title}".`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">Website Pages</h2>
          <p className="text-xs text-[#292B28]/65">
            Create, edit, publish, unpublish, duplicate, and restore version snapshots for all Sambodhi Retreat pages.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 bg-[#173D32] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F]"
        >
          <Plus className="h-4 w-4 text-[#DFC57B]" />
          <span>Create New Page</span>
        </button>
      </div>

      {notice ? (
        <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs text-[#10291F]">
          {notice}
        </div>
      ) : null}

      {/* Search & Status Filters */}
      <div className="flex flex-wrap items-center gap-3 border border-[#173D32]/12 bg-[#FFFFFF] p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#173D32]/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pages by title or slug..."
            className="w-full border border-[#173D32]/18 bg-[#F8F6EF]/50 py-2 pl-9 pr-3 text-xs text-[#10291F] focus:border-[#A88A36] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | PageStatus)}
          className="border border-[#173D32]/18 bg-[#F8F6EF]/50 px-3 py-2 text-xs text-[#10291F]"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="pending_review">Pending Review</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Pages Table */}
      <div className="overflow-x-auto border border-[#173D32]/12 bg-[#FFFFFF]">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-[#173D32]/12 bg-[#F8F6EF] text-[10.5px] uppercase tracking-[0.14em] text-[#173D32]">
            <tr>
              <th className="px-4 py-3">Page Title</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Sections</th>
              <th className="px-4 py-3">Version</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173D32]/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#292B28]/60">
                  Loading pages...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#292B28]/60">
                  No pages found. Use Dashboard &ldquo;Initialize CMS Data&rdquo; or create a page above.
                </td>
              </tr>
            ) : (
              filtered.map((page) => (
                <tr key={page.id} className="hover:bg-[#F8F6EF]/45">
                  <td className="px-4 py-3.5 font-medium text-[#10291F]">{page.title}</td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-[#292B28]/75">
                    {page.slug}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={page.status}
                      onChange={(e) =>
                        void handleStatusToggle(page, e.target.value as PageStatus)
                      }
                      className="border border-[#173D32]/20 bg-[#F8F6EF] px-2 py-1 text-[11px] font-medium text-[#10291F]"
                    >
                      <option value="draft">Draft</option>
                      <option value="pending_review">Pending Review</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-[#292B28]/70">
                    {page.sections?.length ?? 0}
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-[#292B28]/70">
                    v{page.version || 1}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenInBuilder(page.id)}
                        title="Open in Visual Page Builder"
                        className="inline-flex items-center gap-1 border border-[#173D32]/20 bg-[#F8F6EF] px-2.5 py-1.5 text-[11px] font-medium text-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF]"
                      >
                        <Blocks className="h-3.5 w-3.5" />
                        <span>Builder</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(page)}
                        className="border border-[#173D32]/20 px-2.5 py-1.5 text-[11px] font-medium text-[#10291F] hover:border-[#A88A36]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void openRevisions(page)}
                        title="Version History"
                        className="border border-[#173D32]/20 p-1.5 text-[#173D32] hover:border-[#A88A36]"
                      >
                        <History className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDuplicate(page)}
                        title="Duplicate Page"
                        className="border border-[#173D32]/20 p-1.5 text-[#173D32] hover:border-[#A88A36]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {isAdmin ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(page)}
                          title="Delete Page"
                          className="border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Page Editor Modal */}
      {showEditor ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#A88A36]/35 bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#173D32]/12 pb-3">
              <h3 className="font-serif text-xl text-[#10291F]">
                {editingId ? 'Edit Page Metadata & SEO' : 'Create New Page'}
              </h3>
              <button type="button" onClick={() => setShowEditor(false)}>
                <X className="h-5 w-5 text-[#292B28]/60" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                    Page Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="/custom-page"
                    className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                    Workflow Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as PageStatus })
                    }
                    className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
                  >
                    <option value="draft">Draft (Private)</option>
                    <option value="pending_review">Pending Review</option>
                    <option value="published">Published (Live)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                    Hero Image URL
                  </label>
                  <input
                    type="text"
                    maxLength={1000}
                    value={form.heroImage}
                    onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
                    placeholder="https://... or /assets/..."
                    className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                  Hero Headline
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={form.heroTitle}
                  onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                  className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                  Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  maxLength={600}
                  value={form.heroSubtitle}
                  onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                  className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
                />
              </div>

              <div className="border-t border-[#173D32]/12 pt-4">
                <p className="font-semibold uppercase tracking-[0.14em] text-[#A88A36]">
                  Page SEO Settings
                </p>
                <div className="mt-3 space-y-3">
                  <input
                    type="text"
                    placeholder="Meta Title"
                    value={form.seo.metaTitle}
                    onChange={(e) =>
                      setForm({ ...form, seo: { ...form.seo, metaTitle: e.target.value } })
                    }
                    className="w-full border border-[#173D32]/20 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Meta Description"
                    value={form.seo.metaDescription}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        seo: { ...form.seo, metaDescription: e.target.value },
                      })
                    }
                    className="w-full border border-[#173D32]/20 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="border border-[#173D32]/20 px-4 py-2 text-xs font-medium text-[#173D32]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-[#173D32] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F]"
                >
                  <Save className="h-3.5 w-3.5 text-[#DFC57B]" />
                  <span>{saving ? 'Saving...' : 'Save Page'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Version History Drawer */}
      {revisionsPage ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#10291F]/55">
          <div className="h-full w-full max-w-md overflow-y-auto bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#173D32]/12 pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A88A36]">
                  Version History
                </p>
                <h3 className="font-serif text-xl text-[#10291F]">
                  {revisionsPage.title}
                </h3>
              </div>
              <button type="button" onClick={() => setRevisionsPage(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {revisions.length === 0 ? (
              <p className="mt-6 text-xs text-[#292B28]/65">
                No saved revision snapshots yet for this page. Every update creates an immutable snapshot automatically.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {revisions.map((rev) => (
                  <li
                    key={rev.id}
                    className="border border-[#173D32]/14 bg-[#F8F6EF]/60 p-4 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#10291F]">
                        Version {rev.version}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleRestoreRevision(rev)}
                        className="inline-flex items-center gap-1 bg-[#173D32] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#FFFFFF]"
                      >
                        <RotateCcw className="h-3 w-3 text-[#DFC57B]" />
                        <span>Restore</span>
                      </button>
                    </div>
                    <p className="mt-1.5 text-[#292B28]/75">{rev.note}</p>
                    {rev.createdAt ? (
                      <p className="mt-1 text-[11px] text-[#292B28]/55">
                        {rev.createdAt.toDate().toLocaleString()}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}

      {/* Delete Confirmation Modal */}
      {confirmDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/60 p-4">
          <div className="w-full max-w-md border border-red-200 bg-[#FFFFFF] p-6">
            <h3 className="font-serif text-xl text-[#10291F]">Delete Page?</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#292B28]/75">
              Are you sure you want to permanently delete <strong>{confirmDelete.title}</strong> ({confirmDelete.slug})? This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="border border-[#173D32]/20 px-4 py-2 text-xs text-[#173D32]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="bg-red-700 px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-red-800"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
