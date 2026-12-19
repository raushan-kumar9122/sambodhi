import React, { useCallback, useEffect, useState } from 'react';
import { Check, Plus, Save, Star, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import { isSafePublicUrl, normalizeImageUrlInput } from '../../lib/firebase';
import {
  deleteCmsDocument,
  fetchCollectionAdmin,
  saveEntityRecord,
} from '../../services/cmsService';
import { TestimonialRecord } from '../../types/cms';
import { MediaUrlInput } from './MediaUrlInput';

type HospitalityKind =
  | 'accommodation'
  | 'dining'
  | 'experiences'
  | 'celebrations'
  | 'gallery'
  | 'testimonials'
  | 'offers';

const COLLECTION_MAP: Record<HospitalityKind, string> = {
  accommodation: 'accommodations',
  dining: 'diningItems',
  experiences: 'experiences',
  celebrations: 'celebrationVenues',
  gallery: 'galleryItems',
  testimonials: 'testimonials',
  offers: 'offers',
};

const TITLES: Record<HospitalityKind, { heading: string; sub: string; itemLabel: string }> = {
  accommodation: {
    heading: 'Accommodation Manager',
    sub: 'Manage Tree Cottages, Honeymoon Cottage, Gol Building, Suites Rooms, Buddha Heights, and new residences.',
    itemLabel: 'Accommodation',
  },
  dining: {
    heading: 'Dining Manager',
    sub: 'Manage The Restaurant, Bit & Bits Café, menu highlights, and curated dining experiences.',
    itemLabel: 'Dining Venue',
  },
  experiences: {
    heading: 'Experiences & Amenities Manager',
    sub: 'Manage Swimming Pool, Private Splash Pools, Nature & Trails, and guest recreation.',
    itemLabel: 'Experience',
  },
  celebrations: {
    heading: 'Celebrations & Events Manager',
    sub: 'Manage Destination Weddings, Corporate Retreats, Banquets, and Special Occasions.',
    itemLabel: 'Event Venue',
  },
  gallery: {
    heading: 'Gallery & Video Manager',
    sub: 'Organize resort photographs and videos by category with captions and alt text.',
    itemLabel: 'Gallery Item',
  },
  testimonials: {
    heading: 'Testimonials Moderation',
    sub: 'Add, approve, reject, feature, and reorder verified guest reviews.',
    itemLabel: 'Testimonial',
  },
  offers: {
    heading: 'Offers & Packages Manager',
    sub: 'Create seasonal packages with validity dates. Expired offers hide automatically on the live site.',
    itemLabel: 'Offer',
  },
};

function parseLines(val: string): string[] {
  return val
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export const HospitalityManagersModule: React.FC<{ kind: HospitalityKind }> = ({
  kind,
}) => {
  const { profile, isAdmin } = useAuth();
  const { refreshCms } = useCms();

  const colName = COLLECTION_MAP[kind];
  const meta = TITLES[kind];

  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchCollectionAdmin<Record<string, unknown>>(colName, 150);
      list.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
      setItems(list);
    } finally {
      setLoading(false);
    }
  }, [colName]);

  useEffect(() => {
    setModalOpen(false);
    setNotice(null);
    void load();
  }, [load]);

  const buildEmpty = (): Record<string, unknown> => {
    const nextOrder = items.length + 1;
    switch (kind) {
      case 'accommodation':
        return {
          name: '',
          slug: '',
          category: 'Cottages',
          tagline: '',
          description: '',
          capacityNote: '',
          sizeNote: '',
          rateNote: 'Seasonal tariffs available on direct enquiry',
          highlightsText: '',
          amenitiesText: '',
          featuredImage: '',
          galleryImagesText: '',
          order: nextOrder,
          featured: true,
          status: 'published',
        };
      case 'dining':
        return {
          name: '',
          slug: '',
          venueType: 'All-Day Dining',
          tagline: '',
          description: '',
          hoursNote: '',
          highlightsText: '',
          menuHighlightsText: '',
          featuredImage: '',
          order: nextOrder,
          status: 'published',
        };
      case 'experiences':
        return {
          name: '',
          slug: '',
          category: 'Water & Wellness',
          tagline: '',
          description: '',
          timingNote: '',
          highlightsText: '',
          featuredImage: '',
          order: nextOrder,
          status: 'published',
        };
      case 'celebrations':
        return {
          name: '',
          slug: '',
          eventType: 'Weddings',
          tagline: '',
          description: '',
          settingNote: '',
          highlightsText: '',
          featuredImage: '',
          order: nextOrder,
          status: 'published',
        };
      case 'gallery':
        return {
          title: '',
          mediaType: 'image',
          category: 'Architecture & Grounds',
          url: '',
          thumbnailUrl: '',
          altText: '',
          caption: '',
          order: nextOrder,
          featured: false,
          status: 'published',
        };
      case 'testimonials':
        return {
          guestName: '',
          guestOrigin: '',
          stayContext: '',
          quote: '',
          rating: 5,
          status: 'pending',
          featured: false,
          order: nextOrder,
        };
      case 'offers':
        return {
          title: '',
          slug: '',
          badge: 'Seasonal Offer',
          summary: '',
          inclusionsText: '',
          validFrom: '',
          validUntil: '',
          featuredImage: '',
          ctaLabel: 'Enquire for Offer',
          ctaHref: '/book-your-stay',
          order: nextOrder,
          status: 'published',
        };
    }
  };

  const openNew = () => {
    setEditingId(null);
    setForm(buildEmpty());
    setModalOpen(true);
  };

  const openEdit = (item: Record<string, unknown>) => {
    setEditingId(String(item.id));
    setForm({
      ...item,
      highlightsText: Array.isArray(item.highlights) ? item.highlights.join('\n') : '',
      amenitiesText: Array.isArray(item.amenities) ? item.amenities.join('\n') : '',
      galleryImagesText: Array.isArray(item.galleryImages) ? item.galleryImages.join('\n') : '',
      menuHighlightsText: Array.isArray(item.menuHighlights) ? item.menuHighlights.join('\n') : '',
      inclusionsText: Array.isArray(item.inclusions) ? item.inclusions.join('\n') : '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setNotice(null);

    const mkSlug = (raw: string) =>
      raw
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'item';

    try {
      let payload: Record<string, unknown> = {};
      let label = meta.itemLabel;

      if (kind === 'accommodation') {
        const name = String(form.name || '').trim();
        const featuredImg = normalizeImageUrlInput(String(form.featuredImage || ''));
        if (!isSafePublicUrl(featuredImg)) {
          throw new Error('Featured image URL must start with https:// or /');
        }
        label = name;
        payload = {
          name,
          slug: mkSlug(String(form.slug || name)),
          category: String(form.category || 'Cottages'),
          tagline: String(form.tagline || ''),
          description: String(form.description || ''),
          capacityNote: String(form.capacityNote || ''),
          sizeNote: String(form.sizeNote || ''),
          rateNote: String(form.rateNote || ''),
          highlights: parseLines(String(form.highlightsText || '')),
          amenities: parseLines(String(form.amenitiesText || '')),
          featuredImage: featuredImg,
          galleryImages: parseLines(String(form.galleryImagesText || '')).map(normalizeImageUrlInput),
          order: Number(form.order || 1),
          featured: Boolean(form.featured),
          status: String(form.status || 'published'),
        };
      } else if (kind === 'dining') {
        const name = String(form.name || '').trim();
        const featuredImg = normalizeImageUrlInput(String(form.featuredImage || ''));
        if (!isSafePublicUrl(featuredImg)) {
          throw new Error('Featured image URL must start with https:// or /');
        }
        label = name;
        payload = {
          name,
          slug: mkSlug(String(form.slug || name)),
          venueType: String(form.venueType || 'All-Day Dining'),
          tagline: String(form.tagline || ''),
          description: String(form.description || ''),
          hoursNote: String(form.hoursNote || ''),
          highlights: parseLines(String(form.highlightsText || '')),
          menuHighlights: parseLines(String(form.menuHighlightsText || '')),
          featuredImage: featuredImg,
          order: Number(form.order || 1),
          status: String(form.status || 'published'),
        };
      } else if (kind === 'experiences') {
        const name = String(form.name || '').trim();
        const featuredImg = normalizeImageUrlInput(String(form.featuredImage || ''));
        if (!isSafePublicUrl(featuredImg)) {
          throw new Error('Featured image URL must start with https:// or /');
        }
        label = name;
        payload = {
          name,
          slug: mkSlug(String(form.slug || name)),
          category: String(form.category || 'Water & Wellness'),
          tagline: String(form.tagline || ''),
          description: String(form.description || ''),
          timingNote: String(form.timingNote || ''),
          highlights: parseLines(String(form.highlightsText || '')),
          featuredImage: featuredImg,
          order: Number(form.order || 1),
          status: String(form.status || 'published'),
        };
      } else if (kind === 'celebrations') {
        const name = String(form.name || '').trim();
        const featuredImg = normalizeImageUrlInput(String(form.featuredImage || ''));
        if (!isSafePublicUrl(featuredImg)) {
          throw new Error('Featured image URL must start with https:// or /');
        }
        label = name;
        payload = {
          name,
          slug: mkSlug(String(form.slug || name)),
          eventType: String(form.eventType || 'Weddings'),
          tagline: String(form.tagline || ''),
          description: String(form.description || ''),
          settingNote: String(form.settingNote || ''),
          highlights: parseLines(String(form.highlightsText || '')),
          featuredImage: featuredImg,
          order: Number(form.order || 1),
          status: String(form.status || 'published'),
        };
      } else if (kind === 'gallery') {
        const title = String(form.title || '').trim();
        const normalizedUrl = normalizeImageUrlInput(String(form.url || ''));
        if (!isSafePublicUrl(normalizedUrl)) {
          throw new Error('Media URL must start with https:// or /');
        }
        label = title;
        payload = {
          title,
          mediaType: String(form.mediaType || 'image'),
          category: String(form.category || 'General'),
          url: normalizedUrl,
          thumbnailUrl: normalizeImageUrlInput(String(form.thumbnailUrl || normalizedUrl)),
          altText: String(form.altText || title),
          caption: String(form.caption || ''),
          order: Number(form.order || 1),
          featured: Boolean(form.featured),
          status: String(form.status || 'published'),
        };
      } else if (kind === 'testimonials') {
        const guestName = String(form.guestName || '').trim();
        label = guestName;
        payload = {
          guestName,
          guestOrigin: String(form.guestOrigin || ''),
          stayContext: String(form.stayContext || ''),
          quote: String(form.quote || ''),
          rating: Math.max(1, Math.min(5, Number(form.rating || 5))),
          status: String(form.status || 'pending'),
          featured: Boolean(form.featured),
          order: Number(form.order || 1),
        };
      } else if (kind === 'offers') {
        const title = String(form.title || '').trim();
        const featuredImg = normalizeImageUrlInput(String(form.featuredImage || ''));
        if (!isSafePublicUrl(featuredImg)) {
          throw new Error('Featured image URL must start with https:// or /');
        }
        label = title;
        payload = {
          title,
          slug: mkSlug(String(form.slug || title)),
          badge: String(form.badge || ''),
          summary: String(form.summary || ''),
          inclusions: parseLines(String(form.inclusionsText || '')),
          validFrom: String(form.validFrom || ''),
          validUntil: String(form.validUntil || ''),
          featuredImage: featuredImg,
          ctaLabel: String(form.ctaLabel || 'Enquire for Offer'),
          ctaHref: String(form.ctaHref || '/book-your-stay'),
          order: Number(form.order || 1),
          status: String(form.status || 'published'),
        };
      }

      await saveEntityRecord(colName, editingId, payload, profile.role, label);
      await refreshCms();
      await load();
      setModalOpen(false);
      setNotice(`Saved ${meta.itemLabel}: "${label}".`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save record.');
    } finally {
      setSaving(false);
    }
  };

  const quickModerateTestimonial = async (
    t: TestimonialRecord,
    nextStatus: 'approved' | 'rejected',
  ) => {
    if (!profile) return;
    await saveEntityRecord(
      'testimonials',
      t.id,
      {
        guestName: t.guestName,
        guestOrigin: t.guestOrigin,
        stayContext: t.stayContext,
        quote: t.quote,
        rating: t.rating,
        status: nextStatus,
        featured: t.featured,
        order: t.order,
      },
      profile.role,
      `testimonial (${t.guestName})`,
    );
    await refreshCms();
    await load();
    setNotice(`Testimonial by ${t.guestName} marked ${nextStatus}.`);
  };

  const handleDelete = async (item: Record<string, unknown>) => {
    if (!profile) return;
    const id = String(item.id);
    const label = String(item.name || item.title || item.guestName || id);
    await deleteCmsDocument(colName, id, label, profile.role);
    await refreshCms();
    await load();
    setNotice(`Deleted "${label}".`);
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">{meta.heading}</h2>
          <p className="text-xs text-[#292B28]/65">{meta.sub}</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 bg-[#173D32] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F]"
        >
          <Plus className="h-4 w-4 text-[#DFC57B]" />
          <span>Add {meta.itemLabel}</span>
        </button>
      </div>

      {notice ? (
        <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs text-[#10291F]">
          {notice}
        </div>
      ) : null}

      {loading ? (
        <p className="py-10 text-center text-xs text-[#292B28]/60">Loading records...</p>
      ) : items.length === 0 ? (
        <div className="border border-dashed border-[#173D32]/20 bg-[#FFFFFF] p-12 text-center text-xs text-[#292B28]/65">
          No {meta.itemLabel.toLowerCase()} records yet. Add one above or run Dashboard &ldquo;Initialize CMS Data&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const id = String(item.id);
            const title = String(item.name || item.title || item.guestName || 'Untitled');
            const sub = String(
              item.category ||
                item.venueType ||
                item.eventType ||
                item.badge ||
                item.stayContext ||
                '',
            );
            const body = String(item.tagline || item.summary || item.quote || item.caption || '');
            const img = String(item.featuredImage || item.url || '');
            const status = String(item.status || 'published');
            const isExpiredOffer =
              kind === 'offers' &&
              typeof item.validUntil === 'string' &&
              item.validUntil !== '' &&
              item.validUntil < todayIso;

            return (
              <div
                key={id}
                className="flex flex-col border border-[#173D32]/12 bg-[#FFFFFF]"
              >
                {img ? (
                  <img
                    src={img}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="h-40 w-full object-cover"
                  />
                ) : null}
                <div className="flex flex-1 flex-col p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A88A36]">
                      {sub || meta.itemLabel}
                    </span>
                    <span className="border border-[#173D32]/20 bg-[#F8F6EF] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#173D32]">
                      {isExpiredOffer ? 'expired' : status}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-lg text-[#10291F]">{title}</h3>
                  {kind === 'testimonials' ? (
                    <div className="mt-1 flex items-center gap-0.5 text-[#A88A36]">
                      {Array.from({ length: Number(item.rating || 5) }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </div>
                  ) : null}
                  <p className="mt-2 line-clamp-3 flex-1 leading-relaxed text-[#292B28]/72">
                    {body}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#173D32]/10 pt-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="border border-[#173D32]/20 px-3 py-1 text-[11px] font-medium text-[#10291F] hover:border-[#A88A36]"
                      >
                        Edit
                      </button>
                      {kind === 'testimonials' && status !== 'approved' ? (
                        <button
                          type="button"
                          onClick={() =>
                            void quickModerateTestimonial(
                              item as unknown as TestimonialRecord,
                              'approved',
                            )
                          }
                          className="inline-flex items-center gap-1 bg-[#173D32] px-2.5 py-1 text-[11px] text-[#FFFFFF]"
                        >
                          <Check className="h-3 w-3" />
                          <span>Approve</span>
                        </button>
                      ) : null}
                      {kind === 'testimonials' && status !== 'rejected' ? (
                        <button
                          type="button"
                          onClick={() =>
                            void quickModerateTestimonial(
                              item as unknown as TestimonialRecord,
                              'rejected',
                            )
                          }
                          className="border border-red-200 px-2.5 py-1 text-[11px] text-red-700"
                        >
                          Reject
                        </button>
                      ) : null}
                    </div>
                    {(isAdmin ||
                      kind === 'gallery' ||
                      kind === 'testimonials' ||
                      kind === 'offers') ? (
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        className="p-1 text-red-700 hover:text-red-900"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Form */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#A88A36]/35 bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#173D32]/12 pb-3">
              <h3 className="font-serif text-xl text-[#10291F]">
                {editingId ? `Edit ${meta.itemLabel}` : `Add ${meta.itemLabel}`}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4 text-xs">
              {kind === 'testimonials' ? (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-semibold text-[#173D32]">Guest Name *</label>
                      <input
                        type="text"
                        required
                        value={String(form.guestName || '')}
                        onChange={(e) => setForm({ ...form, guestName: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Guest City / Origin</label>
                      <input
                        type="text"
                        value={String(form.guestOrigin || '')}
                        onChange={(e) => setForm({ ...form, guestOrigin: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="font-semibold text-[#173D32]">Stay Context</label>
                      <input
                        type="text"
                        placeholder="e.g. Family Stay"
                        value={String(form.stayContext || '')}
                        onChange={(e) => setForm({ ...form, stayContext: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Rating (1-5)</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={Number(form.rating || 5)}
                        onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Moderation Status</label>
                      <select
                        value={String(form.status || 'pending')}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved (Public)</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="font-semibold text-[#173D32]">Guest Review Quote *</label>
                    <textarea
                      required
                      minLength={10}
                      rows={4}
                      value={String(form.quote || '')}
                      onChange={(e) => setForm({ ...form, quote: e.target.value })}
                      className="mt-1 w-full border border-[#173D32]/20 p-3"
                    />
                  </div>
                </>
              ) : kind === 'gallery' ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-[#173D32]">Title *</label>
                      <input
                        type="text"
                        required
                        value={String(form.title || '')}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Media Type</label>
                      <select
                        value={String(form.mediaType || 'image')}
                        onChange={(e) => setForm({ ...form, mediaType: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      >
                        <option value="image">Photograph</option>
                        <option value="video">Video</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-[#173D32]">Category</label>
                      <input
                        type="text"
                        value={String(form.category || '')}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Status</label>
                      <select
                        value={String(form.status || 'published')}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                  </div>
                  <MediaUrlInput
                    label="Media URL (https://, Google Drive link, or /) *"
                    required
                    allowVideo={String(form.mediaType || 'image') === 'video'}
                    folder="General"
                    value={String(form.url || '')}
                    onChange={(nextUrl, suggestedAlt) =>
                      setForm({
                        ...form,
                        url: nextUrl,
                        ...(suggestedAlt && !String(form.altText || '').trim()
                          ? { altText: suggestedAlt }
                          : {}),
                      })
                    }
                  />
                  <div>
                    <label className="font-semibold text-[#173D32]">Alt Text</label>
                    <input
                      type="text"
                      value={String(form.altText || '')}
                      onChange={(e) => setForm({ ...form, altText: e.target.value })}
                      className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#173D32]">Caption</label>
                    <textarea
                      rows={2}
                      value={String(form.caption || '')}
                      onChange={(e) => setForm({ ...form, caption: e.target.value })}
                      className="mt-1 w-full border border-[#173D32]/20 p-2.5"
                    />
                  </div>
                </>
              ) : kind === 'offers' ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-[#173D32]">Offer Title *</label>
                      <input
                        type="text"
                        required
                        value={String(form.title || '')}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Badge Label</label>
                      <input
                        type="text"
                        value={String(form.badge || '')}
                        onChange={(e) => setForm({ ...form, badge: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="font-semibold text-[#173D32]">Valid From</label>
                      <input
                        type="date"
                        value={String(form.validFrom || '')}
                        onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Valid Until (Auto-hides after)</label>
                      <input
                        type="date"
                        value={String(form.validUntil || '')}
                        onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Status</label>
                      <select
                        value={String(form.status || 'published')}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="font-semibold text-[#173D32]">Offer Summary</label>
                    <textarea
                      rows={3}
                      value={String(form.summary || '')}
                      onChange={(e) => setForm({ ...form, summary: e.target.value })}
                      className="mt-1 w-full border border-[#173D32]/20 p-2.5"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#173D32]">Inclusions (one per line)</label>
                    <textarea
                      rows={3}
                      value={String(form.inclusionsText || '')}
                      onChange={(e) => setForm({ ...form, inclusionsText: e.target.value })}
                      className="mt-1 w-full border border-[#173D32]/20 p-2.5"
                    />
                  </div>
                  <MediaUrlInput
                    label="Featured Image URL"
                    folder="General"
                    value={String(form.featuredImage || '')}
                    onChange={(nextUrl) => setForm({ ...form, featuredImage: nextUrl })}
                  />
                </>
              ) : (
                /* Accommodation, Dining, Experiences, Celebrations */
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-[#173D32]">Name *</label>
                      <input
                        type="text"
                        required
                        value={String(form.name || '')}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Category / Type</label>
                      <input
                        type="text"
                        value={String(
                          form.category || form.venueType || form.eventType || '',
                        )}
                        onChange={(e) => {
                          if (kind === 'dining') setForm({ ...form, venueType: e.target.value });
                          else if (kind === 'celebrations')
                            setForm({ ...form, eventType: e.target.value });
                          else setForm({ ...form, category: e.target.value });
                        }}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-[#173D32]">Tagline</label>
                      <input
                        type="text"
                        value={String(form.tagline || '')}
                        onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#173D32]">Status</label>
                      <select
                        value={String(form.status || 'published')}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="font-semibold text-[#173D32]">Description</label>
                    <textarea
                      rows={3}
                      value={String(form.description || '')}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="mt-1 w-full border border-[#173D32]/20 p-2.5"
                    />
                  </div>
                  {kind === 'accommodation' ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Occupancy note"
                        value={String(form.capacityNote || '')}
                        onChange={(e) => setForm({ ...form, capacityNote: e.target.value })}
                        className="border border-[#173D32]/20 px-3 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Residence note"
                        value={String(form.sizeNote || '')}
                        onChange={(e) => setForm({ ...form, sizeNote: e.target.value })}
                        className="border border-[#173D32]/20 px-3 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Tariff / Enquiry note"
                        value={String(form.rateNote || '')}
                        onChange={(e) => setForm({ ...form, rateNote: e.target.value })}
                        className="border border-[#173D32]/20 px-3 py-2"
                      />
                    </div>
                  ) : null}
                  <MediaUrlInput
                    label="Featured Image URL"
                    folder={
                      kind === 'accommodation'
                        ? 'Accommodations'
                        : kind === 'dining'
                          ? 'Dining'
                          : kind === 'experiences'
                            ? 'Experiences'
                            : 'Celebrations'
                    }
                    value={String(form.featuredImage || '')}
                    onChange={(nextUrl) => setForm({ ...form, featuredImage: nextUrl })}
                  />
                  <div>
                    <label className="font-semibold text-[#173D32]">Highlights (one per line)</label>
                    <textarea
                      rows={3}
                      value={String(form.highlightsText || '')}
                      onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                      className="mt-1 w-full border border-[#173D32]/20 p-2.5"
                    />
                  </div>
                  {kind === 'accommodation' ? (
                    <div>
                      <label className="font-semibold text-[#173D32]">Amenities (one per line)</label>
                      <textarea
                        rows={3}
                        value={String(form.amenitiesText || '')}
                        onChange={(e) => setForm({ ...form, amenitiesText: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 p-2.5"
                      />
                    </div>
                  ) : null}
                  {kind === 'dining' ? (
                    <div>
                      <label className="font-semibold text-[#173D32]">Menu Highlights (one per line)</label>
                      <textarea
                        rows={3}
                        value={String(form.menuHighlightsText || '')}
                        onChange={(e) => setForm({ ...form, menuHighlightsText: e.target.value })}
                        className="mt-1 w-full border border-[#173D32]/20 p-2.5"
                      />
                    </div>
                  ) : null}
                </>
              )}

              <div className="flex justify-end gap-2 border-t border-[#173D32]/12 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-[#173D32]/20 px-4 py-2 text-xs text-[#173D32]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-[#173D32] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
                >
                  <Save className="h-3.5 w-3.5 text-[#DFC57B]" />
                  <span>{saving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
};
