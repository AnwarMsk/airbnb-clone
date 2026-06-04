"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

interface QuickEditDrawerProps {
  listing: any;
  bookings: any[]; // Existing guest bookings for this listing
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function QuickEditDrawer({
  listing,
  bookings,
  isOpen,
  onClose,
  onSave,
}: QuickEditDrawerProps) {
  const [price, setPrice] = useState<number | string>(listing?.price || "");
  const [status, setStatus] = useState(listing?.status || "active");
  const [blockedDates, setBlockedDates] = useState<Array<{ start: string; end: string }>>([]);
  
  // Calendar month/year navigation state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const drawerRef = useRef<HTMLDivElement>(null);

  // Sync state when listing changes
  useEffect(() => {
    if (listing) {
      setPrice(listing.price);
      setStatus(listing.status || "active");
      
      const initialBlocked = (listing.hostBlockedDates || []).map((d: any) => ({
        start: new Date(d.start).toISOString().split("T")[0],
        end: new Date(d.end).toISOString().split("T")[0],
      }));
      setBlockedDates(initialBlocked);
    }
  }, [listing]);

  // Click outside to close drawer
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !listing) return null;

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth(); // 0-indexed

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Calendar math
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay(); // 0 for Sunday, 1 for Monday etc.
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  // Previous month padding
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);
  const prevMonthDays = Array.from(
    { length: firstDay },
    (_, i) => daysInPrevMonth - firstDay + i + 1
  );

  // Active month days
  const activeMonthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Format date helper
  const formatDateString = (year: number, month: number, day: number) => {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  };

  // Check if a day is booked by a guest
  const isDateBookedByGuest = (dateStr: string) => {
    const targetDate = new Date(dateStr);
    targetDate.setUTCHours(12, 0, 0, 0); // avoid midnights offsets
    
    return bookings.some((b) => {
      if (b.status === "cancelled") return false;
      const start = new Date(b.checkIn);
      const end = new Date(b.checkOut);
      start.setUTCHours(12, 0, 0, 0);
      end.setUTCHours(12, 0, 0, 0);
      
      // Guest checks in on start date and checks out on end date
      // The night is booked from start date up to (but not including) end date
      return targetDate >= start && targetDate < end;
    });
  };

  // Check if a day is manually blocked by the host
  const isDateBlockedByHost = (dateStr: string) => {
    const targetDate = new Date(dateStr);
    targetDate.setUTCHours(12, 0, 0, 0);

    return blockedDates.some((range) => {
      const start = new Date(range.start);
      const end = new Date(range.end);
      start.setUTCHours(12, 0, 0, 0);
      end.setUTCHours(12, 0, 0, 0);
      
      return targetDate >= start && targetDate < end;
    });
  };

  // Handle clicking on a calendar day
  const handleDateClick = (day: number) => {
    const dateStr = formatDateString(currentYear, currentMonth, day);
    
    if (isDateBookedByGuest(dateStr)) {
      alert("This night is booked by a guest and cannot be manually modified.");
      return;
    }

    // Toggle blocking this night (from dateStr to next day)
    const nextDayDate = new Date(dateStr);
    nextDayDate.setDate(nextDayDate.getDate() + 1);
    const nextDayStr = nextDayDate.toISOString().split("T")[0];

    const isAlreadyBlocked = isDateBlockedByHost(dateStr);

    if (isAlreadyBlocked) {
      // Unblock: remove this exact range
      setBlockedDates((prev) => 
        prev.filter((range) => !(range.start === dateStr && range.end === nextDayStr))
      );
    } else {
      // Block: add as a single night block range
      setBlockedDates((prev) => [
        ...prev,
        { start: dateStr, end: nextDayStr }
      ]);
    }
  };

  // Clear all blocked dates overrides
  const handleClearBlockedDates = () => {
    setBlockedDates([]);
  };

  // Save updates to API
  const handleSaveChanges = async () => {
    const priceNum = Number(price);
    if (!price || isNaN(priceNum) || priceNum < 10) {
      setError("Nightly price must be a positive number of at least $10.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/host/listings/${listing._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: priceNum,
          status,
          hostBlockedDates: blockedDates
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update listing.");
      }

      onSave();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while saving.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  return (
    <>
      {/* Dim Overlay */}
      <div className="fixed inset-0 bg-on-surface/20 z-40 transition-opacity duration-300 backdrop-blur-[1px]"></div>

      {/* Flyout Drawer */}
      <aside 
        ref={drawerRef}
        className="fixed top-0 right-0 h-full w-full max-w-[480px] bg-surface shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out border-l border-outline-variant/30"
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-surface-container-high flex justify-between items-center bg-surface-bright">
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface font-bold">Quick Edit</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 truncate max-w-[340px]">
              {listing.title}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-background">
          {error && (
            <div className="p-4 bg-error-container text-on-error-container rounded-xl text-sm font-semibold border border-error/20">
              {error}
            </div>
          )}

          {/* Section: Listing Status */}
          <div>
            <label className="block font-label-md text-label-md text-on-surface mb-2 font-bold uppercase tracking-wider">Property Status</label>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">Set whether this property is active and searchable or paused.</p>
            <div className="flex gap-4">
              <button 
                type="button"
                onClick={() => setStatus("active")}
                className={`flex-1 py-3 px-4 rounded-xl border font-label-md text-label-md flex items-center justify-center gap-2 transition-all ${
                  status === "active"
                    ? "bg-green-50 text-green-700 border-green-500 font-bold"
                    : "bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container"
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                Active (Public)
              </button>
              <button 
                type="button"
                onClick={() => setStatus("paused")}
                className={`flex-1 py-3 px-4 rounded-xl border font-label-md text-label-md flex items-center justify-center gap-2 transition-all ${
                  status === "paused"
                    ? "bg-surface-container text-on-surface border-outline font-bold"
                    : "bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container"
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-surface-dim"></span>
                Paused (Hidden)
              </button>
            </div>
          </div>

          <hr className="border-surface-container-high"/>

          {/* Section: Nightly Price */}
          <div>
            <label className="block font-label-md text-label-md text-on-surface mb-2 font-bold uppercase tracking-wider">Nightly Price</label>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">Set your base nightly rate before fees and taxes.</p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-body-lg text-body-lg text-on-surface-variant">$</span>
              <input 
                className="w-full pl-8 pr-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-lg font-semibold text-on-surface transition-all" 
                type="number" 
                value={price}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "") {
                    setPrice("");
                  } else {
                    const cleaned = val.replace(/^0+(?=\d)/, "");
                    setPrice(cleaned);
                  }
                }}
                min="10"
              />
            </div>
          </div>

          <hr className="border-surface-container-high"/>

          {/* Section: Calendar Override */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block font-label-md text-label-md text-on-surface font-bold uppercase tracking-wider">Calendar Override</label>
              <button 
                onClick={handleClearBlockedDates}
                className="text-primary font-label-sm text-label-sm hover:underline cursor-pointer"
              >
                Clear Override Dates
              </button>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
              Select specific dates to manually block availability for host-level maintenance or personal use. Nights already booked by guests cannot be changed here.
            </p>

            {/* Mini Calendar Component */}
            <div className="bg-surface rounded-2xl p-4 border border-surface-container-high shadow-sm">
              {/* Month Header */}
              <div className="flex justify-between items-center mb-4">
                <button 
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 rounded-full hover:bg-surface-container-low text-on-surface-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">chevron_left</span>
                </button>
                <span className="font-label-md text-label-md text-on-surface font-bold">
                  {monthNames[currentMonth]} {currentYear}
                </span>
                <button 
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 rounded-full hover:bg-surface-container-low text-on-surface-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">chevron_right</span>
                </button>
              </div>

              {/* Days of Week */}
              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                  <div key={day} className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 text-center text-sm">
                {/* Previous month padding cells */}
                {prevMonthDays.map((day, idx) => (
                  <div key={`prev-${idx}`} className="p-2 text-surface-dim font-light select-none">
                    {day}
                  </div>
                ))}

                {/* Active Month Days */}
                {activeMonthDays.map((day) => {
                  const dateStr = formatDateString(currentYear, currentMonth, day);
                  const isBooked = isDateBookedByGuest(dateStr);
                  const isBlocked = isDateBlockedByHost(dateStr);

                  let cellStyle = "hover:bg-surface-container-high cursor-pointer rounded-lg";
                  
                  if (isBooked) {
                    cellStyle = "bg-error/10 text-error font-semibold cursor-not-allowed rounded-lg relative after:content-[''] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-error after:rounded-full";
                  } else if (isBlocked) {
                    cellStyle = "bg-primary/10 text-primary font-bold cursor-pointer rounded-lg relative after:content-[''] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-primary after:rounded-full";
                  }

                  return (
                    <div 
                      key={`active-${day}`} 
                      onClick={() => handleDateClick(day)}
                      className={`p-2 select-none transition-all flex flex-col items-center justify-center min-h-[38px] ${cellStyle}`}
                      title={isBooked ? "Booked by Guest" : isBlocked ? "Manually Blocked" : "Available"}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>

              {/* Calendar Legend */}
              <div className="mt-4 pt-4 border-t border-surface-container-low flex justify-between items-center text-xs">
                <div className="flex items-center gap-1.5 text-on-surface-variant">
                  <span className="w-3 h-3 rounded-full bg-primary/20 block"></span> 
                  <span>Host Blocked</span>
                </div>
                <div className="flex items-center gap-1.5 text-on-surface-variant">
                  <span className="w-3 h-3 rounded-full bg-error/20 block"></span> 
                  <span>Guest Booked</span>
                </div>
                <div className="flex items-center gap-1.5 text-on-surface-variant">
                  <span className="w-3 h-3 rounded-full border border-surface-variant block"></span> 
                  <span>Available</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-6 border-t border-surface-container-high bg-surface flex justify-end gap-3 mt-auto">
          <button 
            onClick={onClose}
            className="px-5 py-3 rounded-xl border border-outline text-on-surface font-label-md text-label-md hover:bg-surface-variant transition-colors min-w-[100px] cursor-pointer"
          >
            Cancel
          </button>
          <button 
            onClick={handleSaveChanges}
            disabled={isLoading}
            className="px-5 py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-surface-tint disabled:opacity-50 transition-colors shadow-sm min-w-[120px] cursor-pointer flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
