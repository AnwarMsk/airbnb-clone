"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface BookingItem {
  _id: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  status: "pending" | "confirmed" | "cancelled";
  listing: {
    id: string;
    title: string;
    city: string;
    thumbnailUrl: string;
  };
}

interface BookingsListProps {
  initialUpcoming: BookingItem[];
  initialPast: BookingItem[];
}

export default function BookingsList({ initialUpcoming, initialPast }: BookingsListProps) {
  const router = useRouter();
  
  // Combine lists in unified state to manage transitions seamlessly
  const [bookings, setBookings] = useState<BookingItem[]>(() => {
    // Dedup by _id just in case
    const merged = [...initialUpcoming, ...initialPast];
    const seen = new Set();
    return merged.filter((item) => {
      if (seen.has(item._id)) return false;
      seen.add(item._id);
      return true;
    });
  });
  
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const formatDateRange = (inStr: string, outStr: string) => {
    const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" };
    const checkIn = new Date(inStr);
    const checkOut = new Date(outStr);
    return `${checkIn.toLocaleDateString("en-US", options)} - ${checkOut.toLocaleDateString("en-US", options)}`;
  };

  // Local start of day normalization helper for accurate date checks
  const getLocalDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  };

  // Enforce 24-hour advance cancellation rule on client side
  const canCancelBooking = (checkInStr: string) => {
    const checkInTime = new Date(checkInStr).getTime();
    const nowTime = new Date().getTime();
    return (checkInTime - nowTime) >= 24 * 60 * 60 * 1000;
  };

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm("Are you sure you want to cancel this reservation? This action cannot be undone.")) {
      return;
    }

    setCancellingId(bookingId);
    setError("");

    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to cancel reservation.");
      }

      // Successful cancel: transition booking status in state
      setBookings((prev) =>
        prev.map((item) => (item._id === bookingId ? { ...item, status: "cancelled" as const } : item))
      );

      router.refresh();
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setCancellingId(null);
    }
  };

  const todayLocal = new Date();
  todayLocal.setHours(0, 0, 0, 0);

  // Group bookings dynamically based on state and user local timezone
  const upcoming = bookings.filter(
    (b) => b.status !== "cancelled" && getLocalDate(b.checkIn) >= todayLocal
  );
  
  const past = bookings.filter(
    (b) => b.status !== "cancelled" && getLocalDate(b.checkIn) < todayLocal
  );
  
  const cancelled = bookings.filter(
    (b) => b.status === "cancelled"
  );

  return (
    <div className="flex flex-col gap-10 animate-in fade-in duration-300">
      {error && (
        <div className="bg-error-container/20 border border-error/20 p-4 rounded-xl flex items-center gap-2 text-error text-sm font-semibold max-w-xl">
          <span className="material-symbols-outlined">error</span>
          <span>{error}</span>
        </div>
      )}

      {/* 1. Upcoming Stays Section */}
      <section>
        <h2 className="font-headline-md text-headline-md text-on-surface font-bold mb-4">Upcoming Stays</h2>
        {upcoming.length === 0 ? (
          <div className="border border-dashed border-surface-variant p-10 rounded-2xl text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl mb-2 icon-fill text-surface-dim">flight_takeoff</span>
            <p className="font-body-md text-body-md font-medium">No upcoming stays reserved</p>
            <button
              onClick={() => router.push("/")}
              className="mt-4 px-5 py-2.5 bg-primary hover:bg-surface-tint text-on-primary font-label-md rounded-full shadow-soft font-semibold transition-all hover:scale-105 active:scale-95"
            >
              Start Searching
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcoming.map((booking) => (
              <div key={booking._id} className="border border-surface-variant bg-surface rounded-[20px] overflow-hidden soft-float flex flex-col sm:flex-row transition-all hover:scale-[1.01]">
                {/* Image */}
                <div className="relative w-full sm:w-[180px] h-[160px] bg-surface-container shrink-0">
                  <Image
                    src={booking.listing.thumbnailUrl || "/placeholder.jpg"}
                    alt={booking.listing.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 180px"
                    className="object-cover"
                  />
                </div>
                {/* Details */}
                <div className="p-5 flex flex-col justify-between flex-grow">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 onClick={() => router.push(`/listings/${booking.listing.id}`)} className="font-body-lg text-lg text-on-surface font-bold hover:underline cursor-pointer truncate leading-tight">
                        {booking.listing.title}
                      </h3>
                      <span className="bg-primary-container/20 text-on-primary-fixed-variant px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shrink-0">
                        {booking.status}
                      </span>
                    </div>
                    <p className="font-body-sm text-sm text-on-surface-variant font-medium mt-1">{booking.listing.city}</p>
                    <p className="font-body-md text-sm text-on-surface font-medium mt-3 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-primary">calendar_today</span>
                      {formatDateRange(booking.checkIn, booking.checkOut)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-surface-variant/50">
                    <div className="font-body-md text-on-surface font-bold">Total Paid: <span className="text-primary font-headline-md">${booking.totalPrice}</span></div>
                    {canCancelBooking(booking.checkIn) ? (
                      <button
                        onClick={() => handleCancel(booking._id)}
                        disabled={cancellingId === booking._id}
                        className="px-4 py-2 border border-error hover:bg-error-container/10 text-error font-label-md rounded-[12px] transition-colors disabled:opacity-50 text-xs font-bold shrink-0 flex items-center justify-center gap-1 cursor-pointer font-semibold"
                      >
                        {cancellingId === booking._id ? (
                          <div className="w-4 h-4 border-2 border-error border-t-transparent rounded-full animate-spin" />
                        ) : (
                          "Cancel stay"
                        )}
                      </button>
                    ) : (
                      <span className="text-xs text-on-surface-variant font-bold italic shrink-0 bg-surface-variant/20 px-3 py-1.5 rounded-lg">
                        Non-cancellable
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Past Stays Section */}
      <section className="mt-4">
        <h2 className="font-headline-md text-headline-md text-on-surface font-bold mb-4">Where you&apos;ve been</h2>
        {past.length === 0 ? (
          <div className="border border-dashed border-surface-variant p-8 rounded-2xl text-center text-on-surface-variant text-sm font-medium">
            <span className="material-symbols-outlined text-4xl mb-2 icon-fill text-surface-dim">history</span>
            <p>No past trips logged yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {past.map((booking) => (
              <div key={booking._id} className="border border-surface-variant bg-surface rounded-[20px] overflow-hidden flex flex-col sm:flex-row opacity-80">
                {/* Image */}
                <div className="relative w-full sm:w-[180px] h-[160px] bg-surface-container shrink-0 grayscale-[40%]">
                  <Image
                    src={booking.listing.thumbnailUrl || "/placeholder.jpg"}
                    alt={booking.listing.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 180px"
                    className="object-cover"
                  />
                </div>
                {/* Details */}
                <div className="p-5 flex flex-col justify-between flex-grow bg-surface-container-low/30">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 onClick={() => router.push(`/listings/${booking.listing.id}`)} className="font-body-lg text-lg text-on-surface font-bold hover:underline cursor-pointer truncate leading-tight">
                        {booking.listing.title}
                      </h3>
                      <span className="bg-surface-variant text-on-surface-variant px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shrink-0">
                        {booking.status}
                      </span>
                    </div>
                    <p className="font-body-sm text-sm text-on-surface-variant font-medium mt-1">{booking.listing.city}</p>
                    <p className="font-body-md text-sm text-on-surface-variant font-medium mt-3 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-surface-dim">calendar_today</span>
                      {formatDateRange(booking.checkIn, booking.checkOut)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-surface-variant/50">
                    <div className="font-body-md text-on-surface-variant text-sm font-semibold">Amount Paid: <span className="text-on-surface font-bold">${booking.totalPrice}</span></div>
                    <span className="text-xs text-on-surface-variant font-bold italic shrink-0">Stay completed</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Cancelled Stays Section */}
      <section className="mt-4">
        <h2 className="font-headline-md text-headline-md text-on-surface font-bold mb-4">Cancelled Stays</h2>
        {cancelled.length === 0 ? (
          <div className="border border-dashed border-surface-variant p-8 rounded-2xl text-center text-on-surface-variant text-sm font-medium">
            <span className="material-symbols-outlined text-4xl mb-2 icon-fill text-surface-dim">cancel</span>
            <p>No cancelled stays on record</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cancelled.map((booking) => (
              <div key={booking._id} className="border border-surface-variant bg-surface rounded-[20px] overflow-hidden flex flex-col sm:flex-row opacity-60 grayscale-[10%]">
                {/* Image */}
                <div className="relative w-full sm:w-[180px] h-[160px] bg-surface-container shrink-0 grayscale-[40%]">
                  <Image
                    src={booking.listing.thumbnailUrl || "/placeholder.jpg"}
                    alt={booking.listing.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 180px"
                    className="object-cover"
                  />
                </div>
                {/* Details */}
                <div className="p-5 flex flex-col justify-between flex-grow bg-surface-container-low/30">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 onClick={() => router.push(`/listings/${booking.listing.id}`)} className="font-body-lg text-lg text-on-surface font-bold hover:underline cursor-pointer truncate leading-tight">
                        {booking.listing.title}
                      </h3>
                      <span className="bg-error-container/20 text-on-error-container px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shrink-0">
                        {booking.status}
                      </span>
                    </div>
                    <p className="font-body-sm text-sm text-on-surface-variant font-medium mt-1">{booking.listing.city}</p>
                    <p className="font-body-md text-sm text-on-surface-variant font-medium mt-3 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-surface-dim">calendar_today</span>
                      {formatDateRange(booking.checkIn, booking.checkOut)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-surface-variant/50">
                    <div className="font-body-md text-on-surface-variant text-sm font-semibold">Refunded: <span className="text-on-surface font-bold">${booking.totalPrice}</span></div>
                    <span className="text-xs text-error font-bold italic shrink-0">Stay cancelled</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
