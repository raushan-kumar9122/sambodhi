import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Globe,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import {
  downloadTextFile,
  exportFullCmsBackupJson,
  fetchCollectionAdmin,
  saveSettingDoc,
} from '../../services/cmsService';
import {
  ActivityLogRecord,
  FooterSettings,
  GlobalSeoSettings,
  GlobalSiteSettings,
  NavigationSettings,
} from '../../types/cms';
import { MediaUrlInput } from './MediaUrlInput';
import { AccountSecurityModule } from './AccountSecurityModule';

// =========================================================================
// 1. SEO MANAGER
// =========================================================================
export const SeoManagerModule: React.FC = () => {
  const { profile } = useAuth();
  const { seo, pages, refreshCms } = useCms();
  const [form, setForm] = useState<GlobalSeoSettings>(seo);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setNotice(null);
    try {
      await saveSettingDoc('seo', 'seo', 'published', form, profile.role);
      await refreshCms();
      setNotice('Global SEO & Structured Data settings published.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadSitemap = () => {
    const base = (form.canonicalBaseUrl || 'https://sambodhiretreat.com').replace(/\/$/, '');
    const slugs = Array.from(
      new Set([
        '/',
        '/about',
        '/about/resort-overview',
        '/accommodation',
        '/experiences',
        '/dining',
        '/events',
        '/gallery',
        '/offers',
        '/contact',
        '/book-your-stay',
        ...pages.filter((p) => p.status === 'published' && !p.seo?.noIndex).map((p) => p.slug),
      ]),
    );
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...slugs.map((s) => `  <url><loc>${base}${s === '/' ? '' : s}</loc></url>`),
      '</urlset>',
    ].join('\n');
    downloadTextFile('sitemap.xml', xml, 'application/xml;charset=utf-8;');
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">SEO & Search Optimization</h2>
          <p className="text-xs text-[#292B28]/65">
            Configure site-wide meta tags, Open Graph defaults, JSON-LD Resort schema, robots.txt, and sitemap generation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSitemap}
            className="inline-flex items-center gap-1.5 border border-[#173D32]/25 bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#173D32]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download sitemap.xml</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-[#173D32] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
          >
            <Save className="h-3.5 w-3.5 text-[#DFC57B]" />
            <span>{saving ? 'Saving...' : 'Publish SEO'}</span>
          </button>
        </div>
      </div>

      {notice ? (
        <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs">{notice}</div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 border border-[#173D32]/12 bg-[#FFFFFF] p-6 md:grid-cols-2">
        <div>
          <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
            Default Meta Title
          </label>
          <input
            type="text"
            value={form.defaultMetaTitle}
            onChange={(e) => setForm({ ...form, defaultMetaTitle: e.target.value })}
            className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
            Title Template (%s = Page Title)
          </label>
          <input
            type="text"
            value={form.siteTitleTemplate}
            onChange={(e) => setForm({ ...form, siteTitleTemplate: e.target.value })}
            className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
            Default Meta Description
          </label>
          <textarea
            rows={2}
            value={form.defaultMetaDescription}
            onChange={(e) => setForm({ ...form, defaultMetaDescription: e.target.value })}
            className="mt-1.5 w-full border border-[#173D32]/20 p-3 text-sm"
          />
        </div>
        <div>
          <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
            Canonical Base URL
          </label>
          <input
            type="text"
            value={form.canonicalBaseUrl}
            onChange={(e) => setForm({ ...form, canonicalBaseUrl: e.target.value })}
            className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 font-mono text-sm"
          />
        </div>
        <div>
          <MediaUrlInput
            compact
            label="Default Open Graph Image URL"
            folder="Branding"
            value={form.defaultOgImage}
            onChange={(nextUrl) => setForm({ ...form, defaultOgImage: nextUrl })}
          />
        </div>
        <div>
          <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
            Schema.org Resort Name (JSON-LD)
          </label>
          <input
            type="text"
            value={form.structuredDataHotelName}
            onChange={(e) => setForm({ ...form, structuredDataHotelName: e.target.value })}
            className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
            Google Analytics Measurement ID (Optional)
          </label>
          <input
            type="text"
            placeholder="G-XXXXXXXXXX"
            value={form.googleAnalyticsId}
            onChange={(e) => setForm({ ...form, googleAnalyticsId: e.target.value })}
            className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 font-mono text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="flex items-center gap-1.5 font-semibold uppercase tracking-[0.12em] text-[#173D32]">
            <Globe className="h-3.5 w-3.5 text-[#A88A36]" />
            <span>robots.txt Directives</span>
          </label>
          <textarea
            rows={4}
            value={form.robotsTxt}
            onChange={(e) => setForm({ ...form, robotsTxt: e.target.value })}
            className="mt-1.5 w-full border border-[#173D32]/20 p-3 font-mono text-xs"
          />
        </div>
      </div>
    </form>
  );
};

// =========================================================================
// 2. NAVIGATION & FOOTER MANAGER
// =========================================================================
export const NavigationFooterModule: React.FC = () => {
  const { profile } = useAuth();
  const { navigation, footer, refreshCms } = useCms();

  const [navForm, setNavForm] = useState<NavigationSettings>(navigation);
  const [footForm, setFootForm] = useState<FooterSettings>(footer);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const moveNavItem = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= navForm.items.length) return;
    const copy = [...navForm.items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setNavForm({ ...navForm, items: copy });
  };

  const addNavItem = () => {
    setNavForm({
      ...navForm,
      items: [
        ...navForm.items,
        {
          id: `nav_${Date.now().toString(36)}`,
          label: 'NEW LINK',
          href: '/offers',
          showOnTablet: false,
        },
      ],
    });
  };

  const handleSaveAll = async () => {
    if (!profile) return;
    setSaving(true);
    setNotice(null);
    try {
      await Promise.all([
        saveSettingDoc('navigation', 'navigation', 'published', navForm, profile.role),
        saveSettingDoc('footer', 'footer', 'published', footForm, profile.role),
      ]);
      await refreshCms();
      setNotice('Header navigation and Footer links published live.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save navigation/footer.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">Navigation & Footer Manager</h2>
          <p className="text-xs text-[#292B28]/65">
            Reorder header navigation menus, update the primary booking CTA, and customize footer columns.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSaveAll()}
          className="inline-flex items-center gap-1.5 bg-[#173D32] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
        >
          <Save className="h-3.5 w-3.5 text-[#DFC57B]" />
          <span>{saving ? 'Publishing...' : 'Publish Changes'}</span>
        </button>
      </div>

      {notice ? (
        <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs">{notice}</div>
      ) : null}

      {/* Header Navigation */}
      <div className="space-y-4 border border-[#173D32]/12 bg-[#FFFFFF] p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg text-[#10291F]">Header Navigation Bar</h3>
          <button
            type="button"
            onClick={addNavItem}
            className="inline-flex items-center gap-1 border border-[#173D32]/20 bg-[#F8F6EF] px-3 py-1.5 text-xs text-[#173D32]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Menu Link</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="font-semibold text-[#173D32]">Header CTA Label</label>
            <input
              type="text"
              value={navForm.ctaLabel}
              onChange={(e) => setNavForm({ ...navForm, ctaLabel: e.target.value })}
              className="mt-1 w-full border border-[#173D32]/20 px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold text-[#173D32]">Header CTA URL</label>
            <input
              type="text"
              value={navForm.ctaHref}
              onChange={(e) => setNavForm({ ...navForm, ctaHref: e.target.value })}
              className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 font-mono"
            />
          </div>
          <label className="flex items-center gap-2 pt-5 font-medium text-[#10291F]">
            <input
              type="checkbox"
              checked={navForm.showUtilityBar}
              onChange={(e) => setNavForm({ ...navForm, showUtilityBar: e.target.checked })}
            />
            <span>Show Top Utility Bar (Location & Phone)</span>
          </label>
        </div>

        <div className="space-y-2 pt-2">
          {navForm.items.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-2 border border-[#173D32]/12 bg-[#F8F6EF]/50 p-2.5"
            >
              <input
                type="text"
                value={item.label}
                onChange={(e) => {
                  const next = [...navForm.items];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setNavForm({ ...navForm, items: next });
                }}
                className="w-40 border border-[#173D32]/18 bg-[#FFFFFF] px-2.5 py-1.5 font-medium"
              />
              <input
                type="text"
                value={item.href}
                onChange={(e) => {
                  const next = [...navForm.items];
                  next[idx] = { ...next[idx], href: e.target.value };
                  setNavForm({ ...navForm, items: next });
                }}
                className="min-w-[160px] flex-1 border border-[#173D32]/18 bg-[#FFFFFF] px-2.5 py-1.5 font-mono"
              />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveNavItem(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 text-[#173D32] disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveNavItem(idx, 1)}
                  disabled={idx === navForm.items.length - 1}
                  className="p-1.5 text-[#173D32] disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNavForm({
                      ...navForm,
                      items: navForm.items.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Settings */}
      <div className="space-y-4 border border-[#173D32]/12 bg-[#FFFFFF] p-6">
        <h3 className="font-serif text-lg text-[#10291F]">Website Footer</h3>
        <div>
          <label className="font-semibold text-[#173D32]">Footer Brand Narrative</label>
          <textarea
            rows={2}
            value={footForm.narrative}
            onChange={(e) => setFootForm({ ...footForm, narrative: e.target.value })}
            className="mt-1 w-full border border-[#173D32]/20 p-2.5 text-sm"
          />
        </div>
        <div>
          <label className="font-semibold text-[#173D32]">Copyright Notice</label>
          <input
            type="text"
            value={footForm.copyrightText}
            onChange={(e) => setFootForm({ ...footForm, copyrightText: e.target.value })}
            className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
          />
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 3. GLOBAL WEBSITE SETTINGS
// =========================================================================
export const WebsiteSettingsModule: React.FC = () => {
  const { profile } = useAuth();
  const { global, refreshCms } = useCms();
  const [form, setForm] = useState<GlobalSiteSettings>(global);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'general' | 'security'>('general');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setNotice(null);
    try {
      await saveSettingDoc('global', 'global', 'published', form, profile.role);
      await refreshCms();
      setNotice('Global website settings published live.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (activeTab === 'security') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2 border-b border-[#173D32]/15 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className="border border-[#173D32]/20 bg-[#FFFFFF] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32]"
          >
            General Settings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className="border border-[#173D32] bg-[#173D32] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
          >
            Account Security
          </button>
        </div>
        <AccountSecurityModule />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5 text-xs">
      <div className="flex flex-wrap gap-2 border-b border-[#173D32]/15 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('general')}
          className="border border-[#173D32] bg-[#173D32] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
        >
          General Settings
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className="border border-[#173D32]/20 bg-[#FFFFFF] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32]"
        >
          Account Security
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">Global Website Settings</h2>
          <p className="text-xs text-[#292B28]/65">
            Update Sambodhi Retreat branding, contact details, social URLs, announcement bar, and maintenance mode.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 bg-[#173D32] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
        >
          <Save className="h-3.5 w-3.5 text-[#DFC57B]" />
          <span>{saving ? 'Publishing...' : 'Publish Settings'}</span>
        </button>
      </div>

      {notice ? (
        <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs">{notice}</div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 border border-[#173D32]/12 bg-[#FFFFFF] p-6 md:grid-cols-2">
        <div>
          <label className="font-semibold text-[#173D32]">Website / Resort Name</label>
          <input
            type="text"
            value={form.siteName}
            onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <MediaUrlInput
            compact
            label="Logo Asset URL"
            folder="Branding"
            value={form.logoUrl}
            onChange={(nextUrl) => setForm({ ...form, logoUrl: nextUrl })}
          />
        </div>
        <div>
          <label className="font-semibold text-[#173D32]">Reservations Phone Display</label>
          <input
            type="text"
            value={form.phoneDisplay}
            onChange={(e) =>
              setForm({
                ...form,
                phoneDisplay: e.target.value,
                phoneHref: `tel:${e.target.value.replace(/[^0-9+]/g, '')}`,
              })
            }
            className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="font-semibold text-[#173D32]">WhatsApp Number (Country Code + Digits)</label>
          <input
            type="text"
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 font-mono text-sm"
          />
        </div>
        <div>
          <label className="font-semibold text-[#173D32]">Official Reservations Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="font-semibold text-[#173D32]">Short Address</label>
          <input
            type="text"
            value={form.shortAddress}
            onChange={(e) => setForm({ ...form, shortAddress: e.target.value })}
            className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="font-semibold text-[#173D32]">Instagram URL</label>
          <input
            type="text"
            value={form.instagramHref}
            onChange={(e) => setForm({ ...form, instagramHref: e.target.value })}
            className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 font-mono text-sm"
          />
        </div>
        <div>
          <label className="font-semibold text-[#173D32]">Facebook URL</label>
          <input
            type="text"
            value={form.facebookHref}
            onChange={(e) => setForm({ ...form, facebookHref: e.target.value })}
            className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 font-mono text-sm"
          />
        </div>

        {/* Announcement Banner */}
        <div className="border-t border-[#173D32]/12 pt-4 md:col-span-2">
          <label className="flex items-center gap-2 font-semibold text-[#10291F]">
            <input
              type="checkbox"
              checked={form.announcementEnabled}
              onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })}
            />
            <span>Enable Sitewide Announcement Banner</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Direct Festive Season & Wedding Bookings Now Open — Call +91 72800 23024"
            value={form.announcementText}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="mt-2 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
          />
        </div>

        {/* Maintenance Mode */}
        <div className="border-t border-[#173D32]/12 pt-4 md:col-span-2">
          <label className="flex items-center gap-2 font-semibold text-red-900">
            <input
              type="checkbox"
              checked={form.maintenanceMode}
              onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
            />
            <span>Enable Maintenance Mode (Public site shows maintenance notice; /admin stays accessible)</span>
          </label>
          <textarea
            rows={2}
            value={form.maintenanceMessage}
            onChange={(e) => setForm({ ...form, maintenanceMessage: e.target.value })}
            className="mt-2 w-full border border-[#173D32]/20 p-2.5 text-sm"
          />
        </div>
      </div>
    </form>
  );
};

// =========================================================================
// 4. ACTIVITY LOGS & CMS BACKUP
// =========================================================================
export const ActivityLogsBackupModule: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchCollectionAdmin<ActivityLogRecord>('activityLogs', 150);
      list.sort((a, b) => {
        const ta = a.createdAt ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
      setLogs(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleBackup = async () => {
    setExporting(true);
    try {
      const json = await exportFullCmsBackupJson();
      downloadTextFile(
        `sambodhi-cms-backup-${new Date().toISOString().slice(0, 10)}.json`,
        json,
        'application/json;charset=utf-8;',
      );
    } finally {
      setExporting(false);
    }
  };

  const filtered = logs.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.summary.toLowerCase().includes(q) ||
      l.actorEmail.toLowerCase().includes(q) ||
      l.module.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">Activity Audit Logs & Backup</h2>
          <p className="text-xs text-[#292B28]/65">
            Tamper-evident append-only audit history of all CMS edits, login events, and full-database JSON exports.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 border border-[#173D32]/20 bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#173D32]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleBackup()}
            className="inline-flex items-center gap-1.5 bg-[#173D32] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
          >
            <Download className="h-3.5 w-3.5 text-[#DFC57B]" />
            <span>{exporting ? 'Exporting...' : 'Export Full JSON Backup'}</span>
          </button>
        </div>
      </div>

      <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter audit trail by staff email, module, or action..."
          className="w-full border border-[#173D32]/18 bg-[#F8F6EF]/50 px-3 py-2 text-xs"
        />
      </div>

      <div className="overflow-x-auto border border-[#173D32]/12 bg-[#FFFFFF]">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead className="border-b border-[#173D32]/12 bg-[#F8F6EF] text-[10.5px] uppercase tracking-[0.14em] text-[#173D32]">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Staff Actor</th>
              <th className="px-4 py-3">Action / Module</th>
              <th className="px-4 py-3">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173D32]/10">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[#292B28]/60">
                  Loading audit logs...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[#292B28]/60">
                  No activity logs recorded yet.
                </td>
              </tr>
            ) : (
              filtered.map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[11px] text-[#292B28]/70">
                    {log.createdAt ? log.createdAt.toDate().toLocaleString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#10291F]">{log.actorEmail}</p>
                    <p className="text-[10.5px] text-[#A88A36]">{log.actorRole}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono text-[11px] text-[#173D32]">{log.action}</p>
                    <p className="text-[11px] text-[#292B28]/60">{log.module}</p>
                  </td>
                  <td className="px-4 py-3 text-[#292B28]/85">{log.summary}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
