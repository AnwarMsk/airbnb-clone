"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface HostCalendarViewProps {
  listings: any[];
  bookings: any[];
}

// Helper to generate a consistent pastel color palette for a booking based on its ID
const getBookingColors = (bookingId: string) => {
  let hash = 0;
  for (let i = 0; i < bookingId.length; i++) {
    hash = bookingId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % 5;

  const colors = [
    // 0: Ocean Blue
    {
      bg: "bg-blue-50/80",
      text: "text-blue-800",
      border: "border-blue-200",
      dot: "bg-blue-600",
      pendingBg: "bg-blue-50/40",
      pendingBorder: "border-blue-400/80 border-dashed"
    },
    // 1: Emerald Green
    {
      bg: "bg-emerald-50/80",
      text: "text-emerald-800",
      border: "border-emerald-200",
      dot: "bg-emerald-600",
      pendingBg: "bg-emerald-50/40",
      pendingBorder: "border-emerald-400/80 border-dashed"
    },
    // 2: Indigo
    {
      bg: "bg-indigo-50/80",
      text: "text-indigo-800",
      border: "border-indigo-200",
      dot: "bg-indigo-600",
      pendingBg: "bg-indigo-50/40",
      pendingBorder: "border-indigo-400/80 border-dashed"
    },
    // 3: Rose/Red
    {
      bg: "bg-rose-50/80",
      text: "text-rose-800",
      border: "border-rose-200",
      dot: "bg-rose-600",
      pendingBg: "bg-rose-50/40",
      pendingBorder: "border-rose-400/80 border-dashed"
    },
    // 4: Teal
    {
      bg: "bg-teal-50/80",
      text: "text-teal-800",
      border: "border-teal-200",
      dot: "bg-teal-600",
      pendingBg: "bg-teal-50/40",
      pendingBorder: "border-teal-400/80 border-dashed"
    }
  ];

  return colors[index];
};

export default function HostCalendarView({ listings, bookings }: HostCalendarViewProps) {
  const router = useRouter();

  // If no listings, show empty state early
  const [selectedListingId, setSelectedListingId] = useState<string>(
    listings[0]?._id || ""
  );

  const selectedListing = listings.find((l) => l._id === selectedListingId);

  // Month navigation state
  const [currentDate, setCurrentDate] = useState(new Date());
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Selected cell/booking detail card state
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [selectedBlockDate, setSelectedBlockDate] = useState<string | null>(null);
  const [isActioning, setIsActioning] = useState(false);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const formatDateString = (year: number, month: number, day: number) => {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  // Pad cells from previous month
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);
  const prevCells = Array.from(
    { length: firstDay },
    (_, i) => daysInPrevMonth - firstDay + i + 1
  );

  const activeDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Find booking on a given date (starts on checkIn up to but not including checkOut)
  const getBookingForDate = (dateStr: string) => {
    const target = new Date(dateStr);
    target.setUTCHours(12, 0, 0, 0);

    return bookings.find((b) => {
      if (b.listing.id !== selectedListingId || b.status === "cancelled") return false;
      const start = new Date(b.checkIn);
      const end = new Date(b.checkOut);
      start.setUTCHours(12, 0, 0, 0);
      end.setUTCHours(12, 0, 0, 0);
      return target >= start && target < end;
    });
  };

  // Find host manual blocks on a date
  const isDateBlockedByHost = (dateStr: string) => {
    if (!selectedListing) return false;
    const target = new Date(dateStr);
    target.setUTCHours(12, 0, 0, 0);

    const blocks = selectedListing.hostBlockedDates || [];
    return blocks.some((range: any) => {
      const start = new Date(range.start);
      const end = new Date(range.end);
      start.setUTCHours(12, 0, 0, 0);
      end.setUTCHours(12, 0, 0, 0);
      return target >= start && target < end;
    });
  };

  const handleCellClick = (day: number) => {
    setSelectedBooking(null);
    setSelectedBlockDate(null);

    const dateStr = formatDateString(currentYear, currentMonth, day);
    const guestBooking = getBookingForDate(dateStr);

    if (guestBooking) {
      setSelectedBooking(guestBooking);
    } else {
      setSelectedBlockDate(dateStr);
    }
  };

  const handleToggleBlock = async () => {
    if (!selectedBlockDate || !selectedListing) return;

    setIsActioning(true);
    const nextDay = new Date(selectedBlockDate);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextDayStr = nextDay.toISOString().split("T")[0];

    const isCurrentlyBlocked = isDateBlockedByHost(selectedBlockDate);
    let updatedBlocks = [...(selectedListing.hostBlockedDates || [])].map((d) => ({
      start: new Date(d.start).toISOString().split("T")[0],
      end: new Date(d.end).toISOString().split("T")[0],
    }));

    if (isCurrentlyBlocked) {
      // Unblock: remove exact range
      updatedBlocks = updatedBlocks.filter(
        (r) => !(r.start === selectedBlockDate && r.end === nextDayStr)
      );
    } else {
      // Block: add one night range
      updatedBlocks.push({ start: selectedBlockDate, end: nextDayStr });
    }

    try {
      const res = await fetch(`/api/host/listings/${selectedListingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostBlockedDates: updatedBlocks }),
      });

      if (!res.ok) {
        throw new Error("Failed to update availability block.");
      }

      // Re-fetch changes
      router.refresh();
      window.location.reload();
    } catch (err: any) {
      alert(err.message || "An error occurred.");
    } finally {
      setIsActioning(false);
      setSelectedBlockDate(null);
    }
  };

  const handleApproveBooking = async (bookingId: string) => {
    setIsActioning(true);
    try {
      const res = await fetch(`/api/host/bookings/${bookingId}/approve`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to approve booking.");
      }
      alert("Booking approved successfully! ✅");
      router.refresh();
      window.location.reload();
    } catch (err: any) {
      alert(err.message || "Could not approve booking.");
    } finally {
      setIsActioning(false);
      setSelectedBooking(null);
    }
  };

  const handleDeclineBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to decline this booking? The dates will be freed on the calendar.")) {
      return;
    }
    setIsActioning(true);
    try {
      const res = await fetch(`/api/host/bookings/${bookingId}/reject`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to decline booking.");
      }
      alert("Booking declined successfully! ✅");
      router.refresh();
      window.location.reload();
    } catch (err: any) {
      alert(err.message || "Could not decline booking.");
    } finally {
      setIsActioning(false);
      setSelectedBooking(null);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  if (listings.length === 0) {
    return (
      <div className="text-center py-20 flex flex-col items-center justify-center gap-2 text-on-surface-variant">
        <span className="material-symbols-outlined text-6xl text-surface-dim mb-2">home_work</span>
        <h3 className="font-headline-md text-xl font-bold text-on-surface">No Properties Found</h3>
        <p className="font-body-md text-sm max-w-sm">You must create a listing first before you can manage availability calendars.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-[1280px] mx-auto pb-stack-xl relative">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">Availability Calendar</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">Manage overrides, view guest checks, and review pending approval stays.</p>
        </div>

        {/* Dropdown Property Filter */}
        <div className="relative shrink-0 min-w-[240px]">
          <select
            value={selectedListingId}
            onChange={(e) => {
              setSelectedListingId(e.target.value);
              setSelectedBooking(null);
              setSelectedBlockDate(null);
            }}
            className="w-full bg-surface-container-low border border-surface-container hover:bg-surface text-on-surface font-label-md text-sm px-4 py-3 rounded-xl appearance-none outline-none pr-10 cursor-pointer font-semibold shadow-soft"
          >
            {listings.map((l) => (
              <option key={l._id} value={l._id}>
                {l.title}
              </option>
            ))}
          </select>
          <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            expand_more
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Calendar Grid Box */}
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-soft flex flex-col gap-6">
          {/* Navigation Control Header */}
          <div className="flex justify-between items-center border-b border-surface-container pb-4">
            <button
              onClick={handlePrevMonth}
              className="p-2.5 rounded-full hover:bg-surface-container-low text-on-surface transition-colors cursor-pointer flex items-center justify-center border border-outline/30"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <h3 className="font-headline-md text-lg text-on-surface font-bold">
              {monthNames[currentMonth]} {currentYear}
            </h3>
            <button
              onClick={handleNextMonth}
              className="p-2.5 rounded-full hover:bg-surface-container-low text-on-surface transition-colors cursor-pointer flex items-center justify-center border border-outline/30"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>

          {/* Weekdays Label */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-on-surface-variant uppercase tracking-wider">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Monthly Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Pad past days cells */}
            {prevCells.map((day, idx) => (
              <div
                key={`pad-${idx}`}
                className="aspect-square bg-surface-container-low/20 text-surface-dim rounded-xl flex items-center justify-center font-light select-none text-xs border border-surface-container-low opacity-40 pointer-events-none"
              >
                {day}
              </div>
            ))}

            {/* Active Month Days */}
            {activeDays.map((day) => {
              const dateStr = formatDateString(currentYear, currentMonth, day);
              const guestBooking = getBookingForDate(dateStr);
              const isBlocked = isDateBlockedByHost(dateStr);

              let cellClass = "bg-surface border border-outline-variant/35 text-on-surface hover:border-primary hover:bg-primary/5 cursor-pointer ";
              let stateIcon = null;

              if (guestBooking) {
                const colors = getBookingColors(guestBooking._id);
                const isPending = guestBooking.status === "pending";
                if (isPending) {
                  cellClass = `${colors.pendingBg} ${colors.text} border-2 ${colors.pendingBorder} font-bold cursor-pointer `;
                  stateIcon = (
                    <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} block animate-pulse`}></span>
                  );
                } else {
                  cellClass = `${colors.bg} ${colors.text} border ${colors.border} font-bold cursor-pointer `;
                  stateIcon = (
                    <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} block`}></span>
                  );
                }
              } else if (isBlocked) {
                cellClass = "bg-surface-container-high text-on-surface-variant border-surface-container font-semibold cursor-pointer relative stripe-pattern ";
                stateIcon = (
                  <span className="w-1.5 h-1.5 rounded-full bg-on-surface-variant/40 block"></span>
                );
              }

              const isSelected =
                (selectedBooking &&
                  getBookingForDate(dateStr)?._id === selectedBooking._id) ||
                selectedBlockDate === dateStr;

              if (isSelected) {
                cellClass += "ring-2 ring-primary ring-offset-1 ";
              }

              return (
                <div
                  key={`day-${day}`}
                  onClick={() => handleCellClick(day)}
                  className={`aspect-square rounded-2xl flex flex-col justify-between p-2.5 transition-all select-none relative group overflow-hidden ${cellClass}`}
                >
                  <span className="text-xs font-semibold">{day}</span>
                  
                  {guestBooking && (
                    <div className="text-[10px] leading-tight font-semibold text-ellipsis overflow-hidden whitespace-nowrap w-full text-center mt-0.5 mb-0.5">
                      {guestBooking.guest.name}
                    </div>
                  )}

                  <div className="flex justify-between items-center w-full">
                    {stateIcon}
                    <span className="text-[9px] text-on-surface-variant hidden group-hover:inline opacity-75 font-semibold">
                      {guestBooking ? "Stay" : isBlocked ? "Blocked" : "Block"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Calendar Status Legend */}
          <div className="pt-4 border-t border-surface-container flex flex-wrap gap-4 text-xs font-semibold justify-center">
            <div className="flex items-center gap-1.5 text-on-surface-variant">
              <span className="w-3.5 h-3.5 rounded-lg bg-surface border border-outline-variant block"></span>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-1.5 text-on-surface-variant">
              <span className="w-3.5 h-3.5 rounded-lg bg-blue-50 border border-blue-200 block"></span>
              <span className="w-3.5 h-3.5 rounded-lg bg-rose-50 border border-rose-200 block -ml-2"></span>
              <span>Guest Stays (Hued)</span>
            </div>
            <div className="flex items-center gap-1.5 text-on-surface-variant">
              <span className="w-3.5 h-3.5 rounded-lg bg-surface-container-low border-2 border-dashed border-outline block"></span>
              <span>Pending Approval (Dashed)</span>
            </div>
            <div className="flex items-center gap-1.5 text-on-surface-variant">
              <span className="w-3.5 h-3.5 rounded-lg bg-surface-container-high border border-surface-container block stripe-pattern"></span>
              <span>Host Blocked</span>
            </div>
          </div>
        </div>

        {/* Side Panel: Detail Card / Controls */}
        <div className="lg:col-span-1 bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-soft flex flex-col gap-5 min-h-[350px]">
          {selectedBooking ? (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-headline-md text-base text-on-surface font-bold">Reservation Info</h3>
                  <p className="font-body-sm text-xs text-on-surface-variant mt-0.5">Stay details and status controls</p>
                </div>
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="p-1 rounded-full hover:bg-surface-container text-on-surface-variant flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              {/* Booking Info Card */}
              <div className="space-y-4 pt-2">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-on-surface-variant font-medium">Guest:</span>
                  <span className="font-bold text-on-surface">{selectedBooking.guest.name}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-on-surface-variant font-medium">Check-in:</span>
                  <span className="font-bold text-on-surface">{formatDate(selectedBooking.checkIn)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-on-surface-variant font-medium">Checkout:</span>
                  <span className="font-bold text-on-surface">{formatDate(selectedBooking.checkOut)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-on-surface-variant font-medium">Total Income:</span>
                  <span className="font-bold text-on-surface text-sm">${selectedBooking.totalPrice}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-on-surface-variant font-medium">Status:</span>
                  <span
                    className={`px-2 py-0.5 text-[9px] font-bold rounded-full uppercase ${
                      selectedBooking.status === "pending"
                        ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                        : "bg-green-50 text-green-700 border border-green-200"
                    }`}
                  >
                    {selectedBooking.status}
                  </span>
                </div>
              </div>

              {/* Approval controls */}
              {selectedBooking.status === "pending" && (
                <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-surface-container">
                  <button
                    onClick={() => handleApproveBooking(selectedBooking._id)}
                    disabled={isActioning}
                    className="w-full bg-primary hover:bg-surface-tint text-on-primary font-label-sm text-xs py-3 rounded-xl font-bold cursor-pointer transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {isActioning ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span className="material-symbols-outlined text-[16px]">done</span>
                    )}
                    <span>Approve Reservation</span>
                  </button>
                  <button
                    onClick={() => handleDeclineBooking(selectedBooking._id)}
                    disabled={isActioning}
                    className="w-full border border-outline hover:bg-surface-variant text-on-surface font-label-sm text-xs py-2.5 rounded-xl cursor-pointer transition-colors disabled:opacity-50"
                  >
                    Decline Request
                  </button>
                </div>
              )}
            </div>
          ) : selectedBlockDate ? (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-headline-md text-base text-on-surface font-bold">Calendar Block</h3>
                  <p className="font-body-sm text-xs text-on-surface-variant mt-0.5">Toggle manual availability block</p>
                </div>
                <button
                  onClick={() => setSelectedBlockDate(null)}
                  className="p-1 rounded-full hover:bg-surface-container text-on-surface-variant flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-on-surface-variant font-medium">Selected Date:</span>
                  <span className="font-bold text-on-surface">{formatDate(selectedBlockDate)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-on-surface-variant font-medium">Current Status:</span>
                  <span
                    className={`px-2 py-0.5 text-[9px] font-bold rounded-full uppercase ${
                      isDateBlockedByHost(selectedBlockDate)
                        ? "bg-surface-container-high text-on-surface-variant"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {isDateBlockedByHost(selectedBlockDate) ? "Blocked by Host" : "Available"}
                  </span>
                </div>
              </div>

              <button
                onClick={handleToggleBlock}
                disabled={isActioning}
                className="w-full bg-primary hover:bg-surface-tint text-on-primary font-label-sm text-xs py-3 rounded-xl font-bold cursor-pointer transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 mt-4"
              >
                {isActioning ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="material-symbols-outlined text-[16px]">lock_open</span>
                )}
                <span>
                  {isDateBlockedByHost(selectedBlockDate)
                    ? "Remove Date Block"
                    : "Block Availability"}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 text-center text-on-surface-variant h-full my-auto">
              <span className="material-symbols-outlined text-4xl text-surface-dim mb-1">info</span>
              <h4 className="font-body-md text-xs font-bold text-on-surface">Select Date or Booking</h4>
              <p className="font-body-sm text-[10px] leading-relaxed max-w-[180px]">
                Click on any calendar day to manually block/unblock availability, or select a booked range to view guest details and approvals.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  function formatDate(dateStr: string | Date) {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
}
