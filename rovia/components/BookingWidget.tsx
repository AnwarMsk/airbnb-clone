"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

interface BookedDateRange {
  start: string;
  end: string;
}

interface BookingWidgetProps {
  listingId: string;
  price: number;
  maxGuests: number;
  bookedDates: BookedDateRange[];
  averageRating: number;
  reviewCount: number;
  isHost?: boolean;
}

export default function BookingWidget({
  listingId,
  price,
  maxGuests,
  bookedDates,
  averageRating,
  reviewCount,
  isHost,
}: BookingWidgetProps) {
  const router = useRouter();
  const { status } = useSession();

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Custom calendar state
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(() => new Date().getMonth());

  // Normalization helper for accurate frontend validation and timezone safety
  const normalizeDate = (dInput: string | Date) => {
    if (typeof dInput === "string") {
      if (dInput.includes("T")) {
        const d = new Date(dInput);
        return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0);
      } else {
        const [y, m, d] = dInput.split("-").map(Number);
        return new Date(y, m - 1, d, 0, 0, 0, 0);
      }
    }
    return new Date(dInput.getFullYear(), dInput.getMonth(), dInput.getDate(), 0, 0, 0, 0);
  };

  const isDateBooked = (day: Date) => {
    const dayTime = day.getTime();
    return bookedDates.some((range) => {
      const start = normalizeDate(range.start).getTime();
      const end = normalizeDate(range.end).getTime();
      // Turnover support: check-in day of one booking is checkout day of previous
      return dayTime >= start && dayTime < end;
    });
  };

  const hasBookedDatesBetween = (startStr: string, endStr: string): boolean => {
    const start = normalizeDate(startStr).getTime();
    const end = normalizeDate(endStr).getTime();
    return bookedDates.some((range) => {
      const bStart = normalizeDate(range.start).getTime();
      const bEnd = normalizeDate(range.end).getTime();
      return bStart < end && bEnd > start;
    });
  };

  const handleDayClick = (day: Date) => {
    setError("");
    const formattedDate = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(formattedDate);
      setCheckOut("");
    } else {
      const start = normalizeDate(checkIn);
      if (day <= start) {
        setCheckIn(formattedDate);
      } else {
        if (hasBookedDatesBetween(checkIn, formattedDate)) {
          setError("Selection overlaps with an existing reservation. Resetting check-in.");
          setCheckIn(formattedDate);
        } else {
          setCheckOut(formattedDate);
          setIsCalendarOpen(false); // Close on complete range selection
        }
      }
    }
  };



  const nextMonth = () => {
    const realToday = new Date();
    if (currentYear > realToday.getFullYear() + 2 || (currentYear === realToday.getFullYear() + 2 && currentMonth >= realToday.getMonth())) {
      return;
    }
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
  };

  const prevMonth = () => {
    const realToday = new Date();
    if (currentYear < realToday.getFullYear() || (currentYear === realToday.getFullYear() && currentMonth <= realToday.getMonth())) {
      return;
    }
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) {
    cells.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    cells.push(new Date(currentYear, currentMonth, i));
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const formatDateString = (dateStr: string) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-").map(Number);
    const dateObj = new Date(y, m - 1, d);
    const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
    return dateObj.toLocaleDateString("en-US", options);
  };

  // Dynamic cost math
  let nights = 0;
  if (checkIn && checkOut) {
    const start = normalizeDate(checkIn);
    const end = normalizeDate(checkOut);
    if (end > start) {
      const diffTime = Math.abs(end.getTime() - start.getTime());
      nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
  }

  const baseCost = price * nights;
  const cleaningFee = nights > 0 ? 150 : 0;
  const serviceFee = nights > 0 ? Math.round(baseCost * 0.10) : 0;
  const total = baseCost + cleaningFee + serviceFee;

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!checkIn || !checkOut) {
      setError("Please select both check-in and checkout dates.");
      return;
    }

    if (status === "unauthenticated") {
      router.push(`/auth?callbackUrl=/listings/${listingId}`);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId,
          checkIn,
          checkOut,
          guests: parseInt(guests, 10),
          totalPrice: total,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      setSuccess(true);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to make reservation.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isHost) {
    return (
      <div className="sticky top-[100px] bg-surface rounded-[24px] p-stack-lg border border-surface-variant soft-float flex flex-col gap-4 text-center items-center animate-in fade-in duration-300">
        <span className="material-symbols-outlined text-[48px] text-primary">admin_panel_settings</span>
        <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Your Property Listing</h3>
        <p className="font-body-md text-on-surface-variant leading-relaxed">
          You are the host of this property. You cannot reserve your own listing as a guest, but you can block dates and manage bookings from your Host Dashboard.
        </p>
        <button
          type="button"
          onClick={() => router.push("/host/listings")}
          className="w-full bg-primary hover:bg-surface-tint text-on-primary font-label-md text-label-md py-4 rounded-[16px] transition-all font-semibold shadow-soft mt-2 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[20px]">dashboard</span>
          Manage in Host Dashboard
        </button>
      </div>
    );
  }

  if (success) {
    return (
      <div className="sticky top-[100px] bg-surface rounded-[24px] p-stack-lg border border-surface-variant soft-float flex flex-col items-center text-center gap-4 animate-in fade-in duration-300">
        <span className="material-symbols-outlined text-[64px] text-primary icon-fill animate-bounce">check_circle</span>
        <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Booking Confirmed!</h3>
        <p className="font-body-md text-on-surface-variant leading-relaxed">
          Your stay has been successfully reserved under your account. We have sent the confirmation details to your email.
        </p>
        <div className="flex flex-col gap-2 w-full mt-4">
          <button
            onClick={() => router.push("/")}
            className="w-full bg-primary hover:bg-surface-tint text-on-primary font-label-md text-label-md py-4 rounded-[16px] transition-all font-semibold shadow-soft"
          >
            Explore More Stays
          </button>
          <button
            onClick={() => {
              setSuccess(false);
              setCheckIn("");
              setCheckOut("");
            }}
            className="w-full bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md py-3 rounded-[16px] transition-all font-medium"
          >
            Book Another Range
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleReserve} className="sticky top-[100px] bg-surface rounded-[24px] p-stack-lg border border-surface-variant soft-float flex flex-col gap-stack-md">
      {/* Pricing Header */}
      <div className="flex justify-between items-baseline mb-2">
        <div className="flex items-baseline gap-1">
          <span className="font-headline-lg text-[26px] text-on-surface font-bold">${price}</span>
          <span className="font-body-md text-body-md text-on-surface-variant font-medium">night</span>
        </div>
        <div className="flex items-center gap-1 text-on-surface">
          <span className="material-symbols-outlined icon-fill text-[16px] text-primary">star</span>
          <span className="font-label-md text-label-md font-semibold">
            {averageRating > 0 ? averageRating.toFixed(2) : "New"}
          </span>
          {reviewCount > 0 && (
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              ({reviewCount} review{reviewCount !== 1 ? "s" : ""})
            </span>
          )}
        </div>
      </div>

      {/* Date & Guest Input Field Group */}
      <div className="flex flex-col border border-outline rounded-[16px] bg-surface relative">
        <div className="flex border-b border-outline">
          <div
            onClick={() => setIsCalendarOpen(true)}
            className="w-1/2 p-3 border-r border-outline hover:bg-surface-container-low transition-colors group relative cursor-pointer"
          >
            <label className="block font-label-sm text-label-sm text-on-surface-variant font-bold uppercase mb-1 group-hover:text-primary transition-colors">Check-in</label>
            <div className="font-body-md text-body-md text-on-surface font-semibold py-1">
              {checkIn ? formatDateString(checkIn) : "Select date"}
            </div>
          </div>
          <div
            onClick={() => setIsCalendarOpen(true)}
            className="w-1/2 p-3 hover:bg-surface-container-low transition-colors group relative cursor-pointer"
          >
            <label className="block font-label-sm text-label-sm text-on-surface-variant font-bold uppercase mb-1 group-hover:text-primary transition-colors">Checkout</label>
            <div className="font-body-md text-body-md text-on-surface font-semibold py-1">
              {checkOut ? formatDateString(checkOut) : "Select date"}
            </div>
          </div>
        </div>

        {/* Guest Count Selector */}
        <div className="p-3 hover:bg-surface-container-low transition-colors flex justify-between items-center group relative">
          <div className="w-full">
            <label className="block font-label-sm text-label-sm text-on-surface-variant font-bold uppercase mb-1 group-hover:text-primary transition-colors">Guests</label>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="bg-transparent border-none outline-none font-body-md text-body-md text-on-surface w-full cursor-pointer appearance-none pr-8 font-semibold"
            >
              {Array.from({ length: maxGuests }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} guest{i + 1 !== 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
          <span className="material-symbols-outlined text-[24px] text-on-surface-variant absolute right-3 pointer-events-none">expand_more</span>
        </div>

        {/* Click outside overlay when calendar is active */}
        {isCalendarOpen && (
          <div className="fixed inset-0 z-20" onClick={() => setIsCalendarOpen(false)} />
        )}

        {/* Premium Floating Datepicker Panel */}
        {isCalendarOpen && (
          <div className="absolute top-[102%] left-0 right-0 z-30 bg-surface border border-surface-variant p-4 rounded-[24px] shadow-lg flex flex-col gap-4 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Month Header controls */}
            <div className="flex justify-between items-center pb-2 border-b border-surface-variant/40">
              <button
                type="button"
                onClick={prevMonth}
                disabled={currentYear < new Date().getFullYear() || (currentYear === new Date().getFullYear() && currentMonth <= new Date().getMonth())}
                className="p-1 hover:bg-surface-variant rounded-full text-on-surface transition-colors cursor-pointer flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <span className="font-label-lg text-sm font-bold text-on-surface">
                {monthNames[currentMonth]} {currentYear}
              </span>
              <button
                type="button"
                onClick={nextMonth}
                disabled={currentYear > new Date().getFullYear() + 2 || (currentYear === new Date().getFullYear() + 2 && currentMonth >= new Date().getMonth())}
                className="p-1 hover:bg-surface-variant rounded-full text-on-surface transition-colors cursor-pointer flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </div>
            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1 text-center font-label-sm text-xs font-bold text-on-surface-variant">
              <span>Su</span>
              <span>Mo</span>
              <span>Tu</span>
              <span>We</span>
              <span>Th</span>
              <span>Fr</span>
              <span>Sa</span>
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="w-full aspect-square" />;

                const dayTime = day.getTime();
                const isPast = dayTime < today.getTime();
                const isBooked = isDateBooked(day);
                const isDisabled = isPast || isBooked;

                const isSelectedCheckIn = checkIn && dayTime === normalizeDate(checkIn).getTime();
                const isSelectedCheckOut = checkOut && dayTime === normalizeDate(checkOut).getTime();
                const isSelected = isSelectedCheckIn || isSelectedCheckOut;

                const isInRange =
                  checkIn &&
                  checkOut &&
                  dayTime > normalizeDate(checkIn).getTime() &&
                  dayTime < normalizeDate(checkOut).getTime();

                let cellClass = "w-full aspect-square flex items-center justify-center text-xs font-semibold rounded-full transition-all cursor-pointer ";

                if (isDisabled) {
                  cellClass += "text-surface-dim line-through opacity-30 cursor-not-allowed pointer-events-none";
                } else if (isSelected) {
                  cellClass += "bg-primary text-on-primary font-bold shadow-soft scale-105";
                } else if (isInRange) {
                  cellClass += "bg-primary-container/20 text-on-primary-fixed-variant rounded-none";
                } else {
                  cellClass += "text-on-surface hover:bg-surface-variant hover:text-primary";
                }

                return (
                  <button
                    key={dayTime}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleDayClick(day)}
                    className={cellClass}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>

            {/* Action Footer */}
            <div className="flex justify-between items-center pt-2 border-t border-surface-variant/40 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setCheckIn("");
                  setCheckOut("");
                }}
                className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer underline"
              >
                Clear dates
              </button>
              <button
                type="button"
                onClick={() => setIsCalendarOpen(false)}
                className="bg-primary hover:bg-surface-tint text-on-primary px-3 py-1.5 rounded-full shadow-soft transition-all active:scale-95 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Error Messages */}
      {error && (
        <div className="bg-error-container/20 border border-error/20 p-3 rounded-[12px] flex items-start gap-2 animate-in fade-in duration-200">
          <span className="material-symbols-outlined text-error text-[18px] shrink-0 mt-0.5">error</span>
          <span className="font-body-sm text-xs text-on-error-container font-semibold leading-relaxed">{error}</span>
        </div>
      )}

      {/* Reservation Submission button */}
      <button
        type="submit"
        disabled={isLoading || !!error}
        className="w-full bg-primary hover:bg-surface-tint text-on-primary font-label-md text-label-md py-4 rounded-[16px] transition-colors mt-2 shadow-soft font-semibold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
        ) : status === "unauthenticated" ? (
          "Log in to Reserve"
        ) : (
          "Reserve"
        )}
      </button>

      <p className="text-center font-body-sm text-body-sm text-on-surface-variant mt-1 font-medium">You won&apos;t be charged yet</p>

      {/* Pricing calculation breakdown */}
      {nights > 0 && (
        <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-surface-variant font-body-md text-body-md text-on-surface-variant animate-in slide-in-from-top-2 duration-300">
          <div className="flex justify-between">
            <span className="underline cursor-pointer hover:text-on-surface">${price} x {nights} night{nights !== 1 ? "s" : ""}</span>
            <span className="text-on-surface font-semibold">${baseCost}</span>
          </div>
          <div className="flex justify-between">
            <span className="underline cursor-pointer hover:text-on-surface">Cleaning fee</span>
            <span className="text-on-surface font-semibold">${cleaningFee}</span>
          </div>
          <div className="flex justify-between">
            <span className="underline cursor-pointer hover:text-on-surface">LuxeStay Service fee</span>
            <span className="text-on-surface font-semibold">${serviceFee}</span>
          </div>
          <div className="flex justify-between mt-2 pt-4 border-t border-surface-variant font-headline-md text-headline-md text-on-surface">
            <span className="font-bold">Total before taxes</span>
            <span className="font-bold">${total}</span>
          </div>
        </div>
      )}
    </form>
  );
}
