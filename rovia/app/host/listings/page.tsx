import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import dbConnect from "../../../lib/mongoose";
import Listing from "../../../models/Listing";
import Booking from "../../../models/Booking";
import HostListingsList from "../../../components/HostListingsList";

export default async function HostListingsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/auth");
  }

  await dbConnect();
  const userId = (session.user as any).id;

  // 1. Fetch Listings
  const dbListings = await Listing.find({ "host.id": userId })
    .sort({ createdAt: -1 })
    .lean();

  const serializedListings = dbListings.map((l: any) => ({
    ...l,
    _id: l._id.toString(),
    host: {
      ...l.host,
      id: l.host.id.toString(),
    },
    bookedDates: (l.bookedDates || []).map((d: any) => ({
      start: d.start.toISOString(),
      end: d.end.toISOString(),
    })),
    hostBlockedDates: (l.hostBlockedDates || []).map((d: any) => ({
      start: d.start.toISOString(),
      end: d.end.toISOString(),
    })),
    createdAt: l.createdAt.toISOString(),
    updatedAt: l.updatedAt.toISOString(),
  }));

  const listingIds = dbListings.map((l: any) => l._id);

  // 2. Fetch Bookings for these listings
  const dbBookings = await Booking.find({
    "listing.id": { $in: listingIds },
  })
    .sort({ checkIn: 1 })
    .lean();

  const serializedBookings = dbBookings.map((b: any) => ({
    ...b,
    _id: b._id.toString(),
    listing: {
      ...b.listing,
      id: b.listing.id.toString(),
    },
    guest: {
      ...b.guest,
      id: b.guest.id.toString(),
    },
    checkIn: b.checkIn.toISOString(),
    checkOut: b.checkOut.toISOString(),
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
  }));

  return (
    <HostListingsList 
      initialListings={serializedListings} 
      bookings={serializedBookings} 
    />
  );
}
