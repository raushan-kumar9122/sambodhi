import React, { useMemo, useState } from 'react';
import { ArrowRight, BedDouble, Calendar, Users } from 'lucide-react';
import { ACCOMMODATION_CATEGORIES } from '../../data/homepage';

interface BookingSearchBarProps {
  onNavigate: (href: string) => void;
}

function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const BookingSearchBar: React.FC<BookingSearchBarProps> = ({ onNavigate }) => {
  const todayStr = useMemo(() => formatDateInput(new Date()), []);
  const defaultCheckIn = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return formatDateInput(d);
  }, []);
  const defaultCheckOut = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return formatDateInput(d);
  }, []);

  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('0');
  const [roomPreference, setRoomPreference] = useState('Any Accommodation');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCheckInChange = (value: string) => {
    setCheckIn(value);
    setErrorMessage(null);
    if (value && checkOut && value >= checkOut) {
      const nextDay = new Date(`${value}T00:00:00`);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOut(formatDateInput(nextDay));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!checkIn || !checkOut) {
      setErrorMessage('Please select both check-in and check-out dates.');
      return;
    }

    if (checkIn < todayStr) {
      setErrorMessage('Check-in date cannot be in the past.');
      return;
    }

    if (checkOut <= checkIn) {
      setErrorMessage('Check-out date must be at least one night after check-in.');
      return;
    }

    setErrorMessage(null);

    const params = new URLSearchParams({
      checkIn,
      checkOut,
      adults,
      children,
      room: roomPreference,
    });

    onNavigate(`/book-your-stay?${params.toString()}`);
  };

  return (
    <section
      id="booking-search-bar"
      aria-label="Reservation availability enquiry"
      className="relative z-20 border-b border-[#173D32]/12 bg-[#F8F6EF]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10 xl:px-12">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="border border-[#173D32]/15 bg-[#FFFFFF] shadow-[0_18px_42px_-24px_rgba(16,41,31,0.14)]"
        >
          <div className="grid grid-cols-1 divide-y divide-[#173D32]/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-12 lg:divide-x">
            {/* 1. Check-in Date */}
            <div className="flex flex-col justify-center px-5 py-4 sm:border-b sm:border-r sm:border-[#173D32]/12 lg:col-span-2 lg:border-b-0 lg:border-r-0">
              <label
                htmlFor="booking-checkin"
                className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]"
              >
                <Calendar className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span>Check-in</span>
              </label>
              <input
                id="booking-checkin"
                type="date"
                min={todayStr}
                value={checkIn}
                onChange={(e) => handleCheckInChange(e.target.value)}
                required
                className="mt-2 w-full bg-transparent font-[family-name:var(--font-body)] text-[13.5px] font-medium tabular-nums text-[#10291F] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#A88A36]"
              />
            </div>

            {/* 2. Check-out Date */}
            <div className="flex flex-col justify-center px-5 py-4 sm:border-b sm:border-[#173D32]/12 lg:col-span-2 lg:border-b-0">
              <label
                htmlFor="booking-checkout"
                className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]"
              >
                <Calendar className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span>Check-out</span>
              </label>
              <input
                id="booking-checkout"
                type="date"
                min={checkIn || todayStr}
                value={checkOut}
                onChange={(e) => {
                  setCheckOut(e.target.value);
                  setErrorMessage(null);
                }}
                required
                className="mt-2 w-full bg-transparent font-[family-name:var(--font-body)] text-[13.5px] font-medium tabular-nums text-[#10291F] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#A88A36]"
              />
            </div>

            {/* 3. Adults */}
            <div className="flex flex-col justify-center px-5 py-4 sm:border-b sm:border-r sm:border-[#173D32]/12 lg:col-span-2 lg:border-b-0 lg:border-r-0">
              <label
                htmlFor="booking-adults"
                className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]"
              >
                <Users className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span>Adults</span>
              </label>
              <select
                id="booking-adults"
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
                className="mt-2 w-full cursor-pointer bg-transparent font-[family-name:var(--font-body)] text-[13.5px] font-medium text-[#10291F] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#A88A36]"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
                  <option key={count} value={String(count)}>
                    {count} {count === 1 ? 'Adult' : 'Adults'}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Children */}
            <div className="flex flex-col justify-center px-5 py-4 sm:border-b sm:border-[#173D32]/12 lg:col-span-1 lg:border-b-0">
              <label
                htmlFor="booking-children"
                className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A88A36]"
              >
                Children
              </label>
              <select
                id="booking-children"
                value={children}
                onChange={(e) => setChildren(e.target.value)}
                className="mt-2 w-full cursor-pointer bg-transparent font-[family-name:var(--font-body)] text-[13.5px] font-medium text-[#10291F] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#A88A36]"
              >
                {[0, 1, 2, 3, 4, 5, 6].map((count) => (
                  <option key={count} value={String(count)}>
                    {count}
                  </option>
                ))}
              </select>
            </div>

            {/* 5. Room Preference */}
            <div className="flex flex-col justify-center px-5 py-4 sm:border-r sm:border-[#173D32]/12 lg:col-span-3 lg:border-r-0">
              <label
                htmlFor="booking-room"
                className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]"
              >
                <BedDouble className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span>Room Preference</span>
              </label>
              <select
                id="booking-room"
                value={roomPreference}
                onChange={(e) => setRoomPreference(e.target.value)}
                className="mt-2 w-full cursor-pointer bg-transparent font-[family-name:var(--font-body)] text-[13.5px] font-medium text-[#10291F] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#A88A36]"
              >
                <option value="Any Accommodation">Any Accommodation</option>
                {ACCOMMODATION_CATEGORIES.map((room) => (
                  <option key={room.id} value={room.name}>
                    {room.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit CTA */}
            <div className="flex items-stretch p-3 sm:p-4 lg:col-span-2 lg:p-2.5">
              <button
                type="submit"
                className="group relative flex min-h-[48px] w-full items-center justify-center gap-2 overflow-hidden bg-[#A88A36] px-4 py-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#10291F] whitespace-nowrap transition-colors duration-300 hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173D32]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -translate-x-full bg-[#173D32] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0"
                />
                <span className="relative z-10">CHECK AVAILABILITY</span>
                <ArrowRight
                  className="relative z-10 h-3.5 w-3.5 shrink-0 transition-transform duration-250 group-hover:translate-x-0.5"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="border-t border-[#A88A36]/30 bg-[#F8F6EF] px-5 py-2.5 text-[12.5px] font-medium text-[#8B3A2B]"
            >
              {errorMessage}
            </div>
          ) : null}
        </form>
      </div>
    </section>
  );
};
