import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Mail,
  MessageCircle,
  Phone,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  deleteCmsDocument,
  downloadTextFile,
  exportEnquiriesToCsv,
  fetchCollectionAdmin,
  updateBookingEnquiryStatus,
} from '../../services/cmsService';
import { BookingEnquiryRecord, BookingEnquiryStatus } from '../../types/cms';

export const BookingsManagerModule: React.FC = () => {
  const { profile, isAdmin } = useAuth();
  const [enquiries, setEnquiries] = useState<BookingEnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingEnquiryStatus>('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selected, setSelected] = useState<BookingEnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<BookingEnquiryStatus>('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchCollectionAdmin<BookingEnquiryRecord>('bookingEnquiries', 200);
      list.sort((a, b) => {
        const ta = a.createdAt ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
      setEnquiries(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (typeFilter !== 'all' && e.enquiryType !== typeFilter) return false;
      if (!q) return true;
      return (
        e.guestName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.phone.toLowerCase().includes(q) ||
        e.roomPreference.toLowerCase().includes(q)
      );
    });
  }, [enquiries, search, statusFilter, typeFilter]);

  const openDetail = (item: BookingEnquiryRecord) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditNotes(item.internalNotes || '');
    setNotice(null);
  };

  const handleSave = async () => {
    if (!selected || !profile) return;
    setSaving(true);
    setNotice(null);
    try {
      await updateBookingEnquiryStatus(selected.id, editStatus, editNotes, profile.role);
      await load();
      setSelected({ ...selected, status: editStatus, internalNotes: editNotes });
      setNotice(`Updated enquiry for ${selected.guestName} to "${editStatus}".`);
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : 'Unable to update enquiry (archived enquiries require Admin privileges).',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: BookingEnquiryRecord) => {
    if (!profile) return;
    await deleteCmsDocument('bookingEnquiries', item.id, `enquiry (${item.guestName})`, profile.role);
    setSelected(null);
    await load();
    setNotice(`Deleted enquiry for ${item.guestName}.`);
  };

  const handleExportCsv = () => {
    const csv = exportEnquiriesToCsv(filtered);
    downloadTextFile(
      `sambodhi-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8;',
    );
  };

  const buildReplyWhatsApp = (e: BookingEnquiryRecord) => {
    const digits = e.phone.replace(/[^0-9]/g, '');
    const msg = `Namaste ${e.guestName}, thank you for enquiring with Sambodhi Retreat regarding ${e.roomPreference || e.enquiryType}. Our reservations desk is pleased to assist you.`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">Booking & Guest Enquiries</h2>
          <p className="text-xs text-[#292B28]/65">
            Confidential guest reservation and celebration enquiries submitted via the Sambodhi Retreat website.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 border border-[#173D32]/25 bg-[#FFFFFF] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV ({filtered.length})</span>
        </button>
      </div>

      {notice ? (
        <div className="border border-[#A88A36]/40 bg-[#FFFFFF] px-4 py-3 text-xs text-[#10291F]">
          {notice}
        </div>
      ) : null}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 border border-[#173D32]/12 bg-[#FFFFFF] p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#173D32]/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guest name, phone, email, or room..."
            className="w-full border border-[#173D32]/18 bg-[#F8F6EF]/50 py-2 pl-9 pr-3 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingEnquiryStatus)}
          className="border border-[#173D32]/18 bg-[#F8F6EF]/50 px-3 py-2 text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border border-[#173D32]/18 bg-[#F8F6EF]/50 px-3 py-2 text-xs"
        >
          <option value="all">All Types</option>
          <option value="stay">Stay</option>
          <option value="wedding">Wedding</option>
          <option value="corporate">Corporate</option>
          <option value="dining">Dining</option>
          <option value="general">General</option>
        </select>
      </div>

      {/* Enquiries Table */}
      <div className="overflow-x-auto border border-[#173D32]/12 bg-[#FFFFFF]">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-[#173D32]/12 bg-[#F8F6EF] text-[10.5px] uppercase tracking-[0.14em] text-[#173D32]">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Type & Room</th>
              <th className="px-4 py-3">Dates & Guests</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173D32]/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#292B28]/60">
                  Loading enquiries...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#292B28]/60">
                  No booking enquiries match the current filters.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8F6EF]/45">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[#10291F]">{item.guestName}</p>
                    <p className="text-[11px] text-[#292B28]/65">{item.phone}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="capitalize font-medium text-[#10291F]">{item.enquiryType}</p>
                    <p className="text-[11px] text-[#292B28]/65">
                      {item.roomPreference || 'Unspecified'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-[#292B28]/80">
                    <p>
                      {item.checkIn || 'Flexible'} {item.checkOut ? `→ ${item.checkOut}` : ''}
                    </p>
                    <p className="text-[11px] text-[#292B28]/60">
                      {item.adults}A{item.children > 0 ? ` · ${item.children}C` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="border border-[#173D32]/20 bg-[#F8F6EF] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#173D32]">
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[11px] text-[#292B28]/65">
                    {item.createdAt ? item.createdAt.toDate().toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openDetail(item)}
                      className="bg-[#173D32] px-3 py-1.5 text-[11px] font-medium text-[#FFFFFF] hover:bg-[#10291F]"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Enquiry Detail Drawer */}
      {selected ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#10291F]/55">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#173D32]/12 pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                  Enquiry Record · {selected.id.slice(0, 12).toUpperCase()}
                </p>
                <h3 className="font-serif text-xl text-[#10291F]">{selected.guestName}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-xs">
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-1.5 border border-[#173D32]/20 px-3 py-1.5 text-[#173D32] hover:bg-[#F8F6EF]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#A88A36]" />
                  <span>{selected.phone}</span>
                </a>
                <a
                  href={`mailto:${selected.email}`}
                  className="inline-flex items-center gap-1.5 border border-[#173D32]/20 px-3 py-1.5 text-[#173D32] hover:bg-[#F8F6EF]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#A88A36]" />
                  <span>Email</span>
                </a>
                <a
                  href={buildReplyWhatsApp(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#A88A36] px-3 py-1.5 font-semibold text-[#10291F]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Reply on WhatsApp</span>
                </a>
              </div>

              <dl className="grid grid-cols-2 gap-3 border border-[#173D32]/12 bg-[#F8F6EF]/60 p-4">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-[#292B28]/60">Email</dt>
                  <dd className="mt-0.5 font-medium text-[#10291F]">{selected.email}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-[#292B28]/60">Enquiry Type</dt>
                  <dd className="mt-0.5 capitalize font-medium text-[#10291F]">{selected.enquiryType}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-[#292B28]/60">Preference</dt>
                  <dd className="mt-0.5 font-medium text-[#10291F]">
                    {selected.roomPreference || 'Any'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-[#292B28]/60">Dates</dt>
                  <dd className="mt-0.5 tabular-nums font-medium text-[#10291F]">
                    {selected.checkIn || 'Flexible'} {selected.checkOut ? `to ${selected.checkOut}` : ''}
                  </dd>
                </div>
              </dl>

              {selected.message ? (
                <div className="border border-[#173D32]/12 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A88A36]">
                    Guest Message
                  </p>
                  <p className="mt-1.5 whitespace-pre-line leading-relaxed text-[#292B28]/85">
                    {selected.message}
                  </p>
                </div>
              ) : null}

              <div>
                <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                  Status Workflow
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as BookingEnquiryStatus)}
                  className="mt-1.5 w-full border border-[#173D32]/20 px-3 py-2 text-sm"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="archived">Archived (Locks for non-admins)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold uppercase tracking-[0.12em] text-[#173D32]">
                  Internal Concierge Notes (Private)
                </label>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Record follow-up calls, quoted tariff, or special arrangements..."
                  className="mt-1.5 w-full border border-[#173D32]/20 p-3 text-sm"
                />
              </div>

              <div className="flex items-center justify-between border-t border-[#173D32]/12 pt-4">
                {isAdmin ? (
                  <button
                    type="button"
                    onClick={() => void handleDelete(selected)}
                    className="inline-flex items-center gap-1.5 text-xs text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Record</span>
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-2 bg-[#173D32] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F]"
                >
                  <Save className="h-3.5 w-3.5 text-[#DFC57B]" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
