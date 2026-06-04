import { getServerSession } from "next-auth/next";
import Link from "next/link";
import mongoose from "mongoose";
import dbConnect from "../../lib/mongoose";
import Booking from "../../models/Booking";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import BookingsList from "../../components/BookingsList";
import { authOptions } from "../api/auth/[...nextauth]/route";

export default async function BookingsPage() {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return (
      <>
        <Navbar variant="home" />
        <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-20 flex flex-col items-center justify-center text-center animate-in fade-in duration-300">
          <span className="material-symbols-outlined text-6xl text-surface-dim mb-4 icon-fill">flight_takeoff</span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold mb-2">Log in to view your bookings</h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md mb-8">
            You can keep track of all your upcoming and past reservations once you sign in to your LuxeStay account.
          </p>
          <Link
            href="/auth?callbackUrl=/bookings"
            className="px-8 py-3.5 rounded-full bg-primary hover:bg-surface-tint text-on-primary font-label-md font-bold transition-all hover:scale-105 active:scale-95 shadow-soft"
          >
            Log in / Sign up
          </Link>
        </main>
        <Footer variant="home" />
      </>
    );
  }

  const userId = new mongoose.Types.ObjectId((session.user as any).id);
  const dbBookings = await Booking.find({ "guest.id": userId }).sort({ checkIn: 1 }).lean();

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const upcomingBookings = dbBookings.filter(
    (b: any) => new Date(b.checkIn) >= today && b.status !== "cancelled"
  );
  
  const pastBookings = dbBookings.filter(
    (b: any) => new Date(b.checkIn) < today || b.status === "cancelled"
  );

  const serializeBooking = (b: any) => ({
    _id: b._id.toString(),
    checkIn: b.checkIn.toISOString(),
    checkOut: b.checkOut.toISOString(),
    totalPrice: b.totalPrice,
    status: b.status as "pending" | "confirmed" | "cancelled",
    listing: {
      id: b.listing.id.toString(),
      title: b.listing.title,
      city: b.listing.city,
      thumbnailUrl: b.listing.thumbnailUrl
    }
  });

  const serializedUpcoming = upcomingBookings.map(serializeBooking);
  const serializedPast = pastBookings.map(serializeBooking);

  return (
    <>
      <Navbar variant="home" />

      <main className="flex-grow w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg min-h-[60vh]">
        <header className="mb-stack-lg">
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface font-bold">
            My Bookings
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 font-medium">
            Manage your dynamic reservations and stays
          </p>
        </header>

        <BookingsList
          initialUpcoming={serializedUpcoming}
          initialPast={serializedPast}
        />
      </main>

      <Footer variant="home" />
    </>
  );
}
