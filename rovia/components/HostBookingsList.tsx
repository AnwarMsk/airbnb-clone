"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface HostBookingsListProps {
  initialBookings: any[];
}

export default function HostBookingsList({ initialBookings }: HostBookingsListProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>(initialBookings);
  const [actioningId, setActioningId] = useState<string | null>(null);

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  // Categorize bookings
  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const upcomingBookings = bookings.filter(
    (b) => new Date(b.checkIn) >= now && b.status === "confirmed"
  );
  const pastBookings = bookings.filter(
    (b) => new Date(b.checkOut) < now && b.status === "confirmed"
  );
  const cancelledBookings = bookings.filter((b) => b.status === "cancelled");

  // Calculate metrics
  const activeBookings = bookings.filter((b) => b.status === "confirmed");
  const totalEarnings = activeBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  const formatDate = (dateStr: string | Date) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleApprove = async (bookingId: string) => {
    setActioningId(bookingId);
    try {
      const res = await fetch(`/api/host/bookings/${bookingId}/approve`, {
        method: "POST",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to approve booking.");
      }

      // Update state local list
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: "confirmed" } : b))
      );
      router.refresh();
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Failed to approve booking.");
    } finally {
      setActioningId(null);
    }
  };

  const handleReject = async (bookingId: string) => {
    if (!confirm("Are you sure you want to decline this booking request? The calendar dates will be released.")) {
      return;
    }
    setActioningId(bookingId);
    try {
      const res = await fetch(`/api/host/bookings/${bookingId}/reject`, {
        method: "POST",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to decline booking.");
      }

      // Update state local list
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: "cancelled" } : b))
      );
      router.refresh();
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Failed to decline booking.");
    } finally {
      setActioningId(null);
    }
  };

  return (
    <div className="flex flex-col gap-stack-lg max-w-[1280px] mx-auto pb-stack-xl">
      {/* Header and Summary stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">Reservations</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">Track guest stays and revenue updates for all your listings.</p>
        </div>

        {/* Total Earnings Summary Card */}
        <div className="bg-surface-container-lowest border border-surface-container p-5 rounded-2xl flex items-center gap-4 shadow-soft">
          <span className="material-symbols-outlined text-secondary text-3xl p-3 bg-secondary/10 rounded-full shrink-0">
            payments
          </span>
          <div>
            <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase tracking-wider">Total Booking Earnings</span>
            <span className="font-headline-md text-headline-md text-on-surface font-bold">
              ${totalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION: Pending Approvals */}
      <section className="space-y-4">
        <h3 className="font-headline-md text-lg text-on-surface border-b border-surface-variant pb-2 font-bold flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full animate-pulse"></span>
          Pending Approval Requests ({pendingBookings.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pendingBookings.length > 0 ? (
            pendingBookings.map((booking) => {
              const isActioning = actioningId === booking._id;
              return (
                <div key={booking._id.toString()} className="bg-yellow-50/20 border border-yellow-200 rounded-2xl p-5 shadow-soft flex flex-col justify-between gap-4">
                  <div className="flex gap-4">
                    <div className="relative w-24 h-20 rounded-xl overflow-hidden shrink-0 bg-surface-container-low">
                      <Image 
                        src={booking.listing.thumbnailUrl || "/default-avatar.svg"} 
                        alt={booking.listing.title} 
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-label-sm text-xs text-yellow-700 font-bold block uppercase tracking-wider mb-1">Approval Required</span>
                      <h4 className="font-label-md text-label-md text-on-surface truncate font-semibold">
                        {booking.listing.title}
                      </h4>
                      <p className="font-body-sm text-sm text-on-surface-variant mb-2">
                        Guest: <span className="font-bold text-on-surface">{booking.guest.name}</span>
                      </p>
                      <p className="font-body-sm text-xs text-on-surface-variant font-medium">
                        {formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}
                      </p>
                    </div>
                    <div className="text-right shrink-0 pl-2">
                      <span className="font-body-md text-body-md text-on-surface font-bold block">
                        ${booking.totalPrice}
                      </span>
                    </div>
                  </div>
                  
                  {/* Approve / Decline CTAs */}
                  <div className="flex justify-end gap-3 pt-3 border-t border-yellow-200/50">
                    <button
                      onClick={() => handleReject(booking._id)}
                      disabled={isActioning}
                      className="px-4 py-2 border border-outline text-on-surface hover:bg-surface-variant rounded-xl font-label-sm text-xs cursor-pointer transition-colors disabled:opacity-50"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() => handleApprove(booking._id)}
                      disabled={isActioning}
                      className="px-4 py-2 bg-primary hover:bg-surface-tint text-on-primary rounded-xl font-label-sm text-xs font-bold cursor-pointer transition-colors disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {isActioning ? (
                        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <span className="material-symbols-outlined text-[14px]">done</span>
                      )}
                      <span>Approve Stay</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full bg-surface-container-low border border-surface-variant p-8 rounded-2xl text-center text-on-surface-variant text-sm font-medium">
              No pending booking requests.
            </div>
          )}
        </div>
      </section>

      {/* Section: Upcoming Reservations */}
      <section className="space-y-4 pt-2">
        <h3 className="font-headline-md text-lg text-on-surface border-b border-surface-variant pb-2 font-bold flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-primary rounded-full"></span>
          Upcoming Stays ({upcomingBookings.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {upcomingBookings.length > 0 ? (
            upcomingBookings.map((booking) => (
              <div key={booking._id.toString()} className="bg-surface-container-lowest border border-surface-container rounded-2xl p-5 shadow-soft hover:shadow-soft-hover transition-shadow flex gap-4">
                <div className="relative w-24 h-20 rounded-xl overflow-hidden shrink-0 bg-surface-container-low">
                  <Image 
                    src={booking.listing.thumbnailUrl || "/default-avatar.svg"} 
                    alt={booking.listing.title} 
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-label-sm text-xs text-primary font-bold block uppercase tracking-wider mb-1">Upcoming Stay</span>
                  <h4 className="font-label-md text-label-md text-on-surface truncate font-semibold">
                    {booking.listing.title}
                  </h4>
                  <p className="font-body-sm text-sm text-on-surface-variant mb-2">
                    Guest: <span className="font-bold text-on-surface">{booking.guest.name}</span>
                  </p>
                  <p className="font-body-sm text-xs text-on-surface-variant">
                    {formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}
                  </p>
                </div>
                <div className="text-right flex flex-col justify-between items-end shrink-0 pl-2">
                  <span className="px-2.5 py-1 bg-green-55/10 text-green-700 text-[10px] font-bold rounded-full uppercase">Confirmed</span>
                  <span className="font-body-md text-body-md text-on-surface font-bold">
                    ${booking.totalPrice}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-surface-container-low border border-surface-variant p-8 rounded-2xl text-center text-on-surface-variant text-sm font-medium">
              No upcoming guest reservations.
            </div>
          )}
        </div>
      </section>

      {/* Section: Completed Stays (Past) */}
      <section className="space-y-4 pt-4">
        <h3 className="font-headline-md text-lg text-on-surface border-b border-surface-variant pb-2 font-bold flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-secondary rounded-full"></span>
          Completed Stays ({pastBookings.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pastBookings.length > 0 ? (
            pastBookings.map((booking) => (
              <div key={booking._id.toString()} className="bg-surface-container-lowest border border-surface-container rounded-2xl p-5 shadow-soft hover:shadow-soft-hover transition-shadow flex gap-4 opacity-80 hover:opacity-100 transition-opacity">
                <div className="relative w-24 h-20 rounded-xl overflow-hidden shrink-0 bg-surface-container-low">
                  <Image 
                    src={booking.listing.thumbnailUrl || "/default-avatar.svg"} 
                    alt={booking.listing.title} 
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-label-sm text-xs text-on-surface-variant font-bold block uppercase tracking-wider mb-1">Completed Stay</span>
                  <h4 className="font-label-md text-label-md text-on-surface truncate font-semibold">
                    {booking.listing.title}
                  </h4>
                  <p className="font-body-sm text-sm text-on-surface-variant mb-2">
                    Guest: <span className="font-bold text-on-surface">{booking.guest.name}</span>
                  </p>
                  <p className="font-body-sm text-xs text-on-surface-variant">
                    {formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}
                  </p>
                </div>
                <div className="text-right flex flex-col justify-between items-end shrink-0 pl-2">
                  <span className="px-2.5 py-1 bg-surface-container text-on-surface-variant text-[10px] font-bold rounded-full uppercase">Completed</span>
                  <span className="font-body-md text-body-md text-on-surface font-bold">
                    ${booking.totalPrice}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-surface-container-low border border-surface-variant p-8 rounded-2xl text-center text-on-surface-variant text-sm font-medium">
              No historical completed stays.
            </div>
          )}
        </div>
      </section>

      {/* Section: Cancelled Stays */}
      <section className="space-y-4 pt-4">
        <h3 className="font-headline-md text-lg text-on-surface border-b border-surface-variant pb-2 font-bold flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-surface-dim rounded-full"></span>
          Cancelled Stays ({cancelledBookings.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cancelledBookings.length > 0 ? (
            cancelledBookings.map((booking) => (
              <div key={booking._id.toString()} className="bg-surface-container-lowest border border-surface-container rounded-2xl p-5 shadow-soft hover:shadow-soft-hover transition-shadow flex gap-4 opacity-50 hover:opacity-70 transition-opacity">
                <div className="relative w-24 h-20 rounded-xl overflow-hidden shrink-0 bg-surface-container-low">
                  <Image 
                    src={booking.listing.thumbnailUrl || "/default-avatar.svg"} 
                    alt={booking.listing.title} 
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-label-sm text-xs text-error font-bold block uppercase tracking-wider mb-1">Cancelled Stay</span>
                  <h4 className="font-label-md text-label-md text-on-surface truncate font-semibold">
                    {booking.listing.title}
                  </h4>
                  <p className="font-body-sm text-sm text-on-surface-variant mb-2">
                    Guest: <span className="font-bold text-on-surface">{booking.guest.name}</span>
                  </p>
                  <p className="font-body-sm text-xs text-on-surface-variant">
                    {formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}
                  </p>
                </div>
                <div className="text-right flex flex-col justify-between items-end shrink-0 pl-2">
                  <span className="px-2.5 py-1 bg-error-container text-on-error-container text-[10px] font-bold rounded-full uppercase">Cancelled</span>
                  <span className="font-body-md text-body-md text-on-surface-variant font-bold line-through">
                    ${booking.totalPrice}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-surface-container-low border border-surface-variant p-8 rounded-2xl text-center text-on-surface-variant text-sm font-medium">
              No cancelled reservations.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
