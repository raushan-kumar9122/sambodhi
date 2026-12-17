import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BedDouble,
  Blocks,
  CalendarCheck2,
  Database,
  FileText,
  Image as ImageIcon,
  MessageSquareQuote,
  Palette,
  RefreshCw,
  Tag,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import {
  fetchDashboardKpis,
  initializeDefaultCmsDatabase,
} from '../../services/cmsService';
import { ActivityLogRecord, AdminModuleId, BookingEnquiryRecord } from '../../types/cms';

interface DashboardModuleProps {
  onSelectModule: (module: AdminModuleId) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({ onSelectModule }) => {
  const { profile, isSuperAdmin } = useAuth();
  const { refreshCms } = useCms();

  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [kpis, setKpis] = useState<{
    totalPages: number;
    publishedPages: number;
    totalAccommodations: number;
    totalEnquiries: number;
    newEnquiries: number;
    confirmedEnquiries: number;
    totalMedia: number;
    totalTestimonials: number;
    totalOffers: number;
    recentLogs: ActivityLogRecord[];
    latestEnquiries: BookingEnquiryRecord[];
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDashboardKpis();
      setKpis(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleInitializeCms = async () => {
    if (!profile) return;
    setInitializing(true);
    setStatusMessage(null);
    try {
      await initializeDefaultCmsDatabase(profile.role);
      await refreshCms();
      await loadData();
      setStatusMessage(
        'Default Sambodhi Retreat pages, accommodations, dining, experiences, celebrations, gallery, and global settings have been initialized in Firestore.',
      );
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Initialization failed.');
    } finally {
      setInitializing(false);
    }
  };

  // Real enquiry distribution by status (never fabricated)
  const enquiryStatusSeries = useMemo(() => {
    const list = kpis?.latestEnquiries ?? [];
    const counts = {
      new: 0,
      contacted: 0,
      confirmed: 0,
      cancelled: 0,
      archived: 0,
    };
    for (const item of list) {
      if (item.status in counts) counts[item.status] += 1;
    }
    const maxVal = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).map(([status, count]) => ({
      status,
      count,
      pct: Math.round((count / maxVal) * 100),
    }));
  }, [kpis?.latestEnquiries]);

  // Real monthly enquiry counts computed from Firestore timestamps
  const monthlySeries = useMemo(() => {
    const list = kpis?.latestEnquiries ?? [];
    const map = new Map<string, number>();
    for (const item of list) {
      if (!item.createdAt) continue;
      const dt = item.createdAt.toDate();
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    const sorted = Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b)).slice(-6);
    const maxVal = Math.max(1, ...sorted.map(([, c]) => c));
    return sorted.map(([month, count]) => ({
      month,
      count,
      pct: Math.round((count / maxVal) * 100),
    }));
  }, [kpis?.latestEnquiries]);

  const cards = [
    {
      label: 'Managed Pages',
      value: kpis?.totalPages ?? 0,
      sub: `${kpis?.publishedPages ?? 0} published`,
      icon: FileText,
      target: 'pages' as AdminModuleId,
    },
    {
      label: 'Booking Enquiries',
      value: kpis?.totalEnquiries ?? 0,
      sub: `${kpis?.newEnquiries ?? 0} new · ${kpis?.confirmedEnquiries ?? 0} confirmed`,
      icon: CalendarCheck2,
      target: 'bookings' as AdminModuleId,
    },
    {
      label: 'Accommodations',
      value: kpis?.totalAccommodations ?? 0,
      sub: 'Room & cottage categories',
      icon: BedDouble,
      target: 'accommodation' as AdminModuleId,
    },
    {
      label: 'Media Library',
      value: kpis?.totalMedia ?? 0,
      sub: 'Cataloged images & videos',
      icon: ImageIcon,
      target: 'media' as AdminModuleId,
    },
    {
      label: 'Testimonials',
      value: kpis?.totalTestimonials ?? 0,
      sub: 'Moderated guest reviews',
      icon: MessageSquareQuote,
      target: 'testimonials' as AdminModuleId,
    },
    {
      label: 'Offers & Packages',
      value: kpis?.totalOffers ?? 0,
      sub: 'Seasonal campaigns',
      icon: Tag,
      target: 'offers' as AdminModuleId,
    },
  ];

  return (
    <div className="space-y-6">
      {/* First-Time Super Admin Initialization Card */}
      {isSuperAdmin && !loading && kpis && kpis.totalPages === 0 ? (
        <div className="flex flex-col justify-between gap-4 border border-[#A88A36]/45 bg-[#10291F] p-6 text-[#F8F6EF] md:flex-row md:items-center">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#DFC57B]">
              First-Time Database Setup
            </p>
            <h2 className="mt-1 font-serif text-2xl text-[#FFFFFF]">
              Initialize Default Sambodhi Retreat CMS Content
            </h2>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#F8F6EF]/78">
              Populate Firestore with all 14 verified Sambodhi Retreat pages (Home, Our Story, Resort Overview, Accommodation, Dining, Experiences, Celebrations, Gallery, Offers, Contact, Book Your Stay, Legal), 5 room categories, dining venues, experiences, gallery, and global theme settings so every section is immediately editable.
            </p>
          </div>
          <button
            type="button"
            disabled={initializing}
            onClick={() => void handleInitializeCms()}
            className="inline-flex shrink-0 items-center gap-2 bg-[#A88A36] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#10291F] transition-colors hover:bg-[#FFFFFF] disabled:opacity-60"
          >
            <Database className="h-4 w-4" />
            <span>{initializing ? 'Initializing...' : 'Initialize CMS Data'}</span>
          </button>
        </div>
      ) : null}

      {statusMessage ? (
        <div className="border border-[#173D32]/25 bg-[#FFFFFF] p-4 text-xs text-[#10291F]">
          {statusMessage}
        </div>
      ) : null}

      {/* Top Row Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">
            Welcome, {profile?.displayName}
          </h2>
          <p className="text-xs text-[#292B28]/65">
            Live metrics fetched directly from Sambodhi Retreat Cloud Firestore.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="inline-flex items-center gap-2 border border-[#173D32]/20 bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#173D32] hover:border-[#173D32]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Real KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onSelectModule(card.target)}
              className="flex items-start justify-between border border-[#173D32]/12 bg-[#FFFFFF] p-5 text-left transition-colors hover:border-[#A88A36]"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#292B28]/60">
                  {card.label}
                </p>
                <p className="mt-2 font-serif text-3xl font-normal tabular-nums text-[#10291F]">
                  {loading ? '—' : card.value}
                </p>
                <p className="mt-1 text-xs text-[#292B28]/65">{card.sub}</p>
              </div>
              <div className="border border-[#A88A36]/30 bg-[#F8F6EF] p-2.5 text-[#173D32]">
                <Icon className="h-5 w-5 text-[#A88A36]" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A88A36]">
          Quick Actions
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onSelectModule('pages')}
            className="inline-flex items-center gap-2 bg-[#173D32] px-4 py-2.5 text-xs font-medium text-[#FFFFFF] hover:bg-[#10291F]"
          >
            <FileText className="h-3.5 w-3.5 text-[#DFC57B]" />
            <span>Manage Pages</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectModule('page-builder')}
            className="inline-flex items-center gap-2 border border-[#173D32]/25 bg-[#F8F6EF] px-4 py-2.5 text-xs font-medium text-[#173D32] hover:border-[#173D32]"
          >
            <Blocks className="h-3.5 w-3.5 text-[#A88A36]" />
            <span>Open Page Builder</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectModule('design-studio')}
            className="inline-flex items-center gap-2 border border-[#173D32]/25 bg-[#F8F6EF] px-4 py-2.5 text-xs font-medium text-[#173D32] hover:border-[#173D32]"
          >
            <Palette className="h-3.5 w-3.5 text-[#A88A36]" />
            <span>Customize Theme</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectModule('bookings')}
            className="inline-flex items-center gap-2 border border-[#173D32]/25 bg-[#F8F6EF] px-4 py-2.5 text-xs font-medium text-[#173D32] hover:border-[#173D32]"
          >
            <CalendarCheck2 className="h-3.5 w-3.5 text-[#A88A36]" />
            <span>Review Enquiries</span>
          </button>
        </div>
      </div>

      {/* Real Data Charts (Empty State when Zero Records) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-6">
          <h3 className="font-serif text-lg text-[#10291F]">Enquiries by Month</h3>
          <p className="text-xs text-[#292B28]/60">
            Computed from recorded booking enquiries
          </p>
          {monthlySeries.length === 0 ? (
            <div className="mt-6 border border-dashed border-[#173D32]/20 bg-[#F8F6EF]/60 py-10 text-center text-xs text-[#292B28]/65">
              No booking enquiries submitted yet. Enquiries from /book-your-stay will chart here automatically.
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {monthlySeries.map((row) => (
                <div key={row.month} className="flex items-center gap-3 text-xs">
                  <span className="w-16 shrink-0 tabular-nums text-[#292B28]/75">
                    {row.month}
                  </span>
                  <div className="h-5 flex-1 bg-[#F8F6EF]">
                    <div
                      className="h-full bg-[#173D32] transition-all"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-semibold tabular-nums text-[#10291F]">
                    {row.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-6">
          <h3 className="font-serif text-lg text-[#10291F]">Enquiry Status Distribution</h3>
          <p className="text-xs text-[#292B28]/60">
            Current pipeline across recorded guest enquiries
          </p>
          {!kpis || kpis.latestEnquiries.length === 0 ? (
            <div className="mt-6 border border-dashed border-[#173D32]/20 bg-[#F8F6EF]/60 py-10 text-center text-xs text-[#292B28]/65">
              No enquiry statuses to display yet.
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {enquiryStatusSeries.map((row) => (
                <div key={row.status} className="flex items-center gap-3 text-xs">
                  <span className="w-24 shrink-0 capitalize text-[#292B28]/75">
                    {row.status}
                  </span>
                  <div className="h-5 flex-1 bg-[#F8F6EF]">
                    <div
                      className="h-full bg-[#A88A36] transition-all"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-semibold tabular-nums text-[#10291F]">
                    {row.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Latest Enquiries & Recent Activity Logs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg text-[#10291F]">Latest Booking Enquiries</h3>
            <button
              type="button"
              onClick={() => onSelectModule('bookings')}
              className="text-xs font-medium text-[#173D32] hover:text-[#A88A36]"
            >
              View All
            </button>
          </div>
          {!kpis || kpis.latestEnquiries.length === 0 ? (
            <p className="mt-6 text-xs text-[#292B28]/60">
              No enquiries recorded yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#173D32]/10">
              {kpis.latestEnquiries.slice(0, 6).map((enq) => (
                <li key={enq.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#10291F]">{enq.guestName}</p>
                    <p className="truncate text-[#292B28]/65">
                      {enq.roomPreference || enq.enquiryType} · {enq.checkIn || 'Flexible dates'}
                    </p>
                  </div>
                  <span className="shrink-0 border border-[#173D32]/20 bg-[#F8F6EF] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                    {enq.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg text-[#10291F]">Recent Activity</h3>
            <button
              type="button"
              onClick={() => onSelectModule('logs')}
              className="text-xs font-medium text-[#173D32] hover:text-[#A88A36]"
            >
              Audit Log
            </button>
          </div>
          {!kpis || kpis.recentLogs.length === 0 ? (
            <p className="mt-6 text-xs text-[#292B28]/60">
              No administrative actions logged yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#173D32]/10">
              {kpis.recentLogs.slice(0, 6).map((log) => (
                <li key={log.id} className="py-3 text-xs">
                  <p className="font-medium text-[#10291F]">{log.summary}</p>
                  <p className="mt-0.5 text-[11px] text-[#292B28]/60">
                    {log.actorEmail} · {log.module}
                    {log.createdAt ? ` · ${log.createdAt.toDate().toLocaleString()}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
