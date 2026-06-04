import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import dbConnect from "../../../lib/mongoose";
import Listing from "../../../models/Listing";
import Booking from "../../../models/Booking";
import HostCalendarView from "../../../components/HostCalendarView";

export default async function HostCalendarPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/auth");
  }

  await dbConnect();
  const userId = (session.user as any).id;

  // 1. Fetch Listings
  const hostListings = await Listing.find({ "host.id": userId }).lean() as any[];
  const listingIds = hostListings.map((l: any) => l._id);

  // 2. Fetch bookings associated with these listings
  const dbBookings = await Booking.find({
    "listing.id": { $in: listingIds },
  }).lean() as any[];

  // Serialize Mongoose models for safe Client Rendering passing
  const serializedListings = hostListings.map((l) => ({
    _id: l._id.toString(),
    title: l.title,
    hostBlockedDates: (l.hostBlockedDates || []).map((b: any) => ({
      start: b.start.toISOString(),
      end: b.end.toISOString(),
    })),
  }));

  const serializedBookings = dbBookings.map((b) => ({
    _id: b._id.toString(),
    checkIn: b.checkIn.toISOString(),
    checkOut: b.checkOut.toISOString(),
    totalPrice: b.totalPrice,
    status: b.status,
    listing: {
      id: b.listing.id.toString(),
      title: b.listing.title,
    },
    guest: {
      id: b.guest.id.toString(),
      name: b.guest.name,
    },
  }));

  return (
    <HostCalendarView
      listings={serializedListings}
      bookings={serializedBookings}
    />
  );
}
