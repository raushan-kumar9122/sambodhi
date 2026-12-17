import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { submitPublicBookingEnquiry } from '../../services/cmsService';

interface BookingEnquiryPageProps {
  search: string;
  onNavigate: (href: string) => void;
}

const DEFAULT_ROOMS = [
  'Tree Cottages',
  'Honeymoon Cottage',
  'Gol Building',
  'Suites Rooms',
  'Buddha Heights',
];

export const BookingEnquiryPage: React.FC<BookingEnquiryPageProps> = ({
  search,
  onNavigate,
}) => {
  const { global, accommodations } = useCms();

  const initialParams = useMemo(() => {
    const params = new URLSearchParams(search);
    return {
      checkIn: params.get('checkIn') || '',
      checkOut: params.get('checkOut') || '',
      adults: Number(params.get('adults') || 2),
      children: Number(params.get('children') || 0),
      room: params.get('room') || '',
    };
  }, [search]);

  const roomOptions = useMemo(() => {
    if (accommodations.length > 0) return accommodations.map((a) => a.name);
    return DEFAULT_ROOMS;
  }, [accommodations]);

  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [enquiryType, setEnquiryType] = useState<
    'stay' | 'wedding' | 'corporate' | 'dining' | 'general'
  >('stay');
  const [roomPreference, setRoomPreference] = useState(
    initialParams.room || roomOptions[0] || '',
  );
  const [checkIn, setCheckIn] = useState(initialParams.checkIn);
  const [checkOut, setCheckOut] = useState(initialParams.checkOut);
  const [adults, setAdults] = useState(initialParams.adults);
  const [children, setChildren] = useState(initialParams.children);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const whatsappHref = useMemo(() => {
    const lines = [
      'Hello Sambodhi Retreat, I would like to enquire about a reservation:',
      guestName ? `Guest: ${guestName}` : null,
      `Type: ${enquiryType}`,
      roomPreference ? `Preference: ${roomPreference}` : null,
      checkIn ? `Check-in: ${checkIn}` : null,
      checkOut ? `Check-out: ${checkOut}` : null,
      `Guests: ${adults} Adults${children > 0 ? `, ${children} Children` : ''}`,
    ].filter(Boolean);
    const digits = global.whatsappNumber.replace(/[^0-9]/g, '') || '917280023024';
    return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join(' | '))}`;
  }, [global.whatsappNumber, guestName, enquiryType, roomPreference, checkIn, checkOut, adults, children]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (guestName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const refId = await submitPublicBookingEnquiry({
        guestName,
        email,
        phone,
        enquiryType,
        roomPreference,
        checkIn,
        checkOut,
        adults,
        children,
        message,
        source: 'website_booking_page',
      });
      setSubmittedRef(refId);
    } catch (err) {
      setError(
        err instanceof Error
          ? 'Could not submit your enquiry right now. Please call our reservations desk directly.'
          : 'Submission failed.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-[#F8F6EF] py-16 md:py-24">
      <div className="mx-auto max-w-[1180px] px-6 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
            Direct Reservations Desk
          </p>
          <h1 className="mt-3 font-serif text-[clamp(2.1rem,4vw,3.3rem)] font-normal leading-[1.15] text-[#10291F]">
            Reserve Your Stay at Sambodhi Retreat
          </h1>
          <p className="mt-4 font-[family-name:var(--font-body)] text-[15px] leading-[1.78] text-[#292B28]/76">
            Submit your preferred dates and stay or celebration requirements below. Our reservations team will personally confirm availability and tailored seasonal tariffs.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Enquiry Form */}
          <div className="border border-[#173D32]/15 bg-[#FFFFFF] p-7 sm:p-9 lg:col-span-8">
            {submittedRef ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#173D32]" strokeWidth={1.5} />
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A88A36]">
                  Enquiry Recorded · Ref {submittedRef.slice(0, 14).toUpperCase()}
                </p>
                <h2 className="mt-2 font-serif text-3xl text-[#10291F]">
                  Thank You, {guestName}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#292B28]/75">
                  Your enquiry has been received by the Sambodhi Retreat Reservations Desk. Our hospitality team will reach out shortly to assist with your dates and preferences.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 bg-[#A88A36] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#10291F] hover:bg-[#173D32] hover:text-[#FFFFFF]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Also Message on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate('/')}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#173D32]/25 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Return Home</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Your name"
                      className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={32}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 ..."
                      className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={200}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                      Enquiry Type
                    </label>
                    <select
                      value={enquiryType}
                      onChange={(e) =>
                        setEnquiryType(
                          e.target.value as 'stay' | 'wedding' | 'corporate' | 'dining' | 'general',
                        )
                      }
                      className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    >
                      <option value="stay">Stay & Accommodation</option>
                      <option value="wedding">Wedding & Celebrations</option>
                      <option value="corporate">Corporate Offsite / Event</option>
                      <option value="dining">Private Dining</option>
                      <option value="general">General Concierge Enquiry</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                      Residence Preference
                    </label>
                    <select
                      value={roomPreference}
                      onChange={(e) => setRoomPreference(e.target.value)}
                      className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    >
                      <option value="">Any Available Category</option>
                      {roomOptions.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                      Check-in Date
                    </label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                      Check-out Date
                    </label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                      Adults
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={adults}
                      onChange={(e) => setAdults(Number(e.target.value))}
                      className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                      Children
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      value={children}
                      onChange={(e) => setChildren(Number(e.target.value))}
                      className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                    Special Requests or Celebration Notes
                  </label>
                  <textarea
                    rows={4}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share arrival preferences, dietary notes, or celebration requirements..."
                    className="mt-2 w-full border border-[#173D32]/20 bg-[#F8F6EF]/50 px-4 py-3 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                  />
                </div>

                {error ? (
                  <p className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                    {error}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#173D32] px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#10291F] disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5 text-[#DFC57B]" />
                    <span>{submitting ? 'Submitting Enquiry...' : 'Submit Booking Enquiry'}</span>
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center gap-2 border border-[#A88A36] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#10291F] transition-colors hover:bg-[#A88A36]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Desk</span>
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Concierge Info Panel */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="border border-[#A88A36]/30 bg-[#10291F] p-7 text-[#F8F6EF]">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#DFC57B]">
                Direct Concierge
              </p>
              <h2 className="mt-2 font-serif text-2xl text-[#FFFFFF]">
                Speak with Reservations
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#F8F6EF]/78">
                Every stay and event is personally confirmed by our on-property team for accuracy and bespoke care.
              </p>
              <div className="mt-6 space-y-4 border-t border-[#A88A36]/25 pt-5 text-sm">
                <a
                  href={global.phoneHref}
                  className="flex items-center gap-3 text-[#F8F6EF] hover:text-[#DFC57B]"
                >
                  <Phone className="h-4 w-4 text-[#A88A36]" />
                  <span className="tabular-nums font-medium">{global.phoneDisplay}</span>
                </a>
                <p className="flex items-start gap-3 text-[#F8F6EF]/80">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A88A36]" />
                  <span>{global.shortAddress}</span>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};
