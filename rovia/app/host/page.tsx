import Link from "next/link";
import Image from "next/image";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../api/auth/[...nextauth]/route";
import dbConnect from "../../lib/mongoose";
import Listing from "../../models/Listing";
import Booking from "../../models/Booking";
import User from "../../models/User";

export default async function HostOverviewPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/auth");
  }

  await dbConnect();
  const userId = (session.user as any).id;

  const dbUser = await User.findById(userId).lean();
  const hostName = dbUser ? dbUser.name : "Host";

  // Calculate dynamic greeting based on system hours
  const hours = new Date().getHours();
  let greeting = "Good morning";
  if (hours >= 12 && hours < 17) {
    greeting = "Good afternoon";
  } else if (hours >= 17 || hours < 5) {
    greeting = "Good evening";
  }

  // 1. Fetch Listings owned by this host
  const hostListings = await Listing.find({ "host.id": userId }).lean();
  const listingIds = hostListings.map((l: any) => l._id);

  // 2. Fetch all bookings for these listings
  const bookings = await Booking.find({ 
    "listing.id": { $in: listingIds } 
  }).lean();

  // 3. Compute Monthly Revenue (from active bookings checking in this month)
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const activeBookings = bookings.filter((b: any) => b.status !== "cancelled");

  const monthlyBookings = activeBookings.filter((b: any) => {
    const checkInDate = new Date(b.checkIn);
    return checkInDate >= startOfMonth && checkInDate <= endOfMonth;
  });

  const monthlyRevenue = monthlyBookings.reduce((sum: number, b: any) => sum + b.totalPrice, 0);

  // Calculate percentage vs last month
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
  const lastMonthBookings = activeBookings.filter((b: any) => {
    const checkInDate = new Date(b.checkIn);
    return checkInDate >= startOfLastMonth && checkInDate <= endOfLastMonth;
  });
  const lastMonthRevenue = lastMonthBookings.reduce((sum: number, b: any) => sum + b.totalPrice, 0);
  
  let revenueChangePercent = 0;
  if (lastMonthRevenue > 0) {
    revenueChangePercent = Math.round(((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue) * 100);
  } else if (monthlyRevenue > 0) {
    revenueChangePercent = 100; // default increase
  }

  // 4. Compute Occupancy Rate over the next 30 days
  const startOf30Days = new Date();
  startOf30Days.setHours(0, 0, 0, 0);
  const endOf30Days = new Date(startOf30Days.getTime() + 30 * 24 * 60 * 60 * 1000);

  let totalBookedDays = 0;
  activeBookings.forEach((b: any) => {
    const checkInDate = new Date(b.checkIn);
    const checkOutDate = new Date(b.checkOut);

    // Overlap range
    const overlapStart = checkInDate > startOf30Days ? checkInDate : startOf30Days;
    const overlapEnd = checkOutDate < endOf30Days ? checkOutDate : endOf30Days;

    if (overlapStart < overlapEnd) {
      const diffTime = Math.abs(overlapEnd.getTime() - overlapStart.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      totalBookedDays += diffDays;
    }
  });

  const totalPossibleDays = hostListings.length * 30;
  const occupancyRate = totalPossibleDays > 0 
    ? Math.round((totalBookedDays / totalPossibleDays) * 100) 
    : 0;

  // 5. Gather Urgent Tasks / Activity list
  const todayStr = now.toISOString().split("T")[0];
  
  const checkInsToday = activeBookings.filter((b: any) => {
    const checkInStr = new Date(b.checkIn).toISOString().split("T")[0];
    return checkInStr === todayStr;
  });

  const checkOutsToday = activeBookings.filter((b: any) => {
    const checkOutStr = new Date(b.checkOut).toISOString().split("T")[0];
    return checkOutStr === todayStr;
  });

  const urgentTasks = [];
  if (checkInsToday.length > 0) {
    urgentTasks.push({
      icon: "login",
      color: "text-secondary",
      text: `${checkInsToday.length} check-in${checkInsToday.length !== 1 ? 's' : ''} today`,
      desc: "Prepare properties for guest arrivals"
    });
  }
  if (checkOutsToday.length > 0) {
    urgentTasks.push({
      icon: "logout",
      color: "text-primary",
      text: `${checkOutsToday.length} check-out${checkOutsToday.length !== 1 ? 's' : ''} today`,
      desc: "Schedule cleaning services"
    });
  }
  if (urgentTasks.length === 0) {
    urgentTasks.push({
      icon: "task_alt",
      color: "text-green-600",
      text: "All caught up!",
      desc: "No urgent check-ins or check-outs today."
    });
  }

  return (
    <div className="flex flex-col gap-stack-lg max-w-[1280px] mx-auto pb-stack-xl">
      {/* Greeting Header */}
      <section className="mb-2">
        <h2 className="font-display-lg text-display-lg text-on-surface">{greeting}, {hostName}</h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-2">
          Here is a summary of your properties and guest activities today.
        </p>
      </section>

      {/* Bento Grid Analytics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Monthly Revenue Card */}
        <div className="bg-surface-container-lowest rounded-2xl p-6 border border-surface-container shadow-soft hover:shadow-soft-hover transition-all">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Monthly Revenue</h3>
            <span className="material-symbols-outlined text-secondary">payments</span>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-headline-lg text-headline-lg text-on-surface">
              ${monthlyRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className={`mt-4 flex items-center gap-2 ${revenueChangePercent >= 0 ? 'text-green-600' : 'text-error'}`}>
            <span className="material-symbols-outlined text-sm">
              {revenueChangePercent >= 0 ? 'trending_up' : 'trending_down'}
            </span>
            <span className="font-label-sm text-label-sm">
              {revenueChangePercent >= 0 ? `+${revenueChangePercent}%` : `${revenueChangePercent}%`} vs last month
            </span>
          </div>
        </div>

        {/* Occupancy Card */}
        <div className="bg-surface-container-lowest rounded-2xl p-6 border border-surface-container shadow-soft hover:shadow-soft-hover transition-all flex items-center justify-between">
          <div className="flex-1">
            <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-2">Occupancy Rate</h3>
            <span className="font-headline-lg text-headline-lg text-on-surface">{occupancyRate}%</span>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Across {hostListings.length} properties (30d window)
            </p>
          </div>
          
          {/* SVG Progress Circle */}
          <div className="relative w-20 h-20 shrink-0 ml-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path 
                className="text-surface-variant" 
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="3"
              />
              <path 
                className="text-secondary transition-all duration-500" 
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                fill="none" 
                stroke="currentColor" 
                strokeDasharray={`${occupancyRate}, 100`} 
                strokeWidth="3"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-label-sm text-label-sm text-on-surface font-bold">
              {occupancyRate}%
            </span>
          </div>
        </div>

        {/* Urgent Tasks Card */}
        <div className="bg-surface-container-lowest rounded-2xl p-6 border border-surface-container shadow-soft hover:shadow-soft-hover transition-all">
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-primary">error</span>
            <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Urgent Tasks</h3>
          </div>
          <ul className="flex flex-col gap-3">
            {urgentTasks.map((task, index) => (
              <li key={index} className="flex items-center gap-3 bg-surface-container-low p-3 rounded-xl border border-surface-variant">
                <span className={`material-symbols-outlined ${task.color} text-xl`}>{task.icon}</span>
                <div className="min-w-0 flex-1">
                  <span className="font-body-sm text-body-sm text-on-surface font-bold block">{task.text}</span>
                  <span className="font-body-sm text-xs text-on-surface-variant block truncate">{task.desc}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Property Overview Section */}
      <section className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="font-headline-md text-headline-md text-on-surface">Your Listings</h2>
          <Link 
            href="/host/listings" 
            className="text-primary font-label-md text-label-md hover:underline flex items-center gap-1"
          >
            Manage all listings
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>

        <div className="flex flex-col gap-4">
          {hostListings.length > 0 ? (
            hostListings.slice(0, 4).map((listing: any) => {
              const isActive = listing.status === "active" || !listing.status;
              return (
                <div key={listing._id.toString()} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl hover:bg-surface-container-low transition-colors group border border-transparent hover:border-surface-variant">
                  <div className="relative w-full sm:w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-surface-container">
                    <Image 
                      src={listing.imageUrls[0] || "/default-avatar.svg"} 
                      alt={listing.title} 
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <h4 className="font-label-md text-label-md text-on-surface truncate font-semibold">
                      {listing.title}
                    </h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {listing.location.city}, {listing.location.state}
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto mt-2 sm:mt-0">
                    <div className="flex items-center gap-2 sm:w-32">
                      <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-surface-dim'}`}></span>
                      <span className="font-label-sm text-label-sm text-on-surface">
                        {isActive ? "Active" : "Paused"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 sm:w-24">
                      <span className="font-label-md text-label-md text-on-surface font-semibold">${listing.price}</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">/nt</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link 
                        href={`/listings/${listing._id.toString()}`} 
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-variant text-on-surface-variant"
                        title="View detail stay"
                      >
                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                      </Link>
                      <Link 
                        href={`/host/listings?edit=${listing._id.toString()}`} 
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-variant text-on-surface-variant"
                        title="Edit properties config"
                      >
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-5xl text-surface-dim">home_work</span>
              <p className="font-body-md text-body-md text-on-surface-variant font-medium">You don&apos;t have any properties listed yet.</p>
              <Link 
                href="/host/listings/new"
                className="mt-4 px-5 py-2.5 bg-primary text-on-primary font-label-md text-label-md rounded-xl hover:bg-surface-tint shadow-sm transition-all"
              >
                List Your Space
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
