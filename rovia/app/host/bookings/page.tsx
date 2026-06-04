import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import dbConnect from "../../../lib/mongoose";
import Listing from "../../../models/Listing";
import Booking from "../../../models/Booking";
import HostBookingsList from "../../../components/HostBookingsList";

export default async function HostBookingsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/auth");
  }

  await dbConnect();
  const userId = (session.user as any).id;

  // 1. Fetch Listings
  const hostListings = await Listing.find({ "host.id": userId }).lean();
  const listingIds = hostListings.map((l: any) => l._id);

  // 2. Fetch all Bookings for these listings
  const dbBookings = await Booking.find({
    "listing.id": { $in: listingIds },
  })
    .sort({ checkIn: 1 })
    .lean() as any[];

  // Serialize Mongoose Documents to plain objects for client-side rendering
  const serializedBookings = dbBookings.map((b) => ({
    _id: b._id.toString(),
    checkIn: b.checkIn.toISOString(),
    checkOut: b.checkOut.toISOString(),
    totalPrice: b.totalPrice,
    status: b.status,
    listing: {
      id: b.listing.id.toString(),
      title: b.listing.title,
      city: b.listing.city,
      thumbnailUrl: b.listing.thumbnailUrl
    },
    guest: {
      id: b.guest.id.toString(),
      name: b.guest.name
    }
  }));

  return <HostBookingsList initialBookings={serializedBookings} />;
}
