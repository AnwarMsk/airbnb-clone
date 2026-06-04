import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import mongoose from "mongoose";
import dbConnect from "../../../lib/mongoose";
import Booking from "../../../models/Booking";
import Listing from "../../../models/Listing";
import { authOptions } from "../auth/[...nextauth]/route";
import { redis } from "../../../lib/redis";

const normalizeToStartOfDay = (dateInput: Date | string) => {
  const d = new Date(dateInput);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

export async function POST(req: Request) {
  try {
    await dbConnect();

    // 1. Authenticate user session
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "You must be logged in to make a reservation." },
        { status: 401 }
      );
    }

    const userObjectId = new mongoose.Types.ObjectId((session.user as any).id);

    // 2. Parse request payload
    const { listingId, checkIn, checkOut, guests, totalPrice } = await req.json();

    if (!listingId || !checkIn || !checkOut || !guests || !totalPrice) {
      return NextResponse.json(
        { error: "All booking parameters are required." },
        { status: 400 }
      );
    }

    // Validate listing object id
    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return NextResponse.json(
        { error: "Invalid listing ID format." },
        { status: 400 }
      );
    }

    // Acquire Redis lock for specific property and date range
    const checkInDateStr = new Date(checkIn).toISOString().split("T")[0];
    const checkOutDateStr = new Date(checkOut).toISOString().split("T")[0];
    const lockKey = `lock:booking:${listingId}:${checkInDateStr}:${checkOutDateStr}`;

    const lockAcquired = await redis.set(lockKey, "locked", "PX", 5000, "NX");

    if (!lockAcquired) {
      return NextResponse.json(
        { error: "These dates are currently being processed by another guest. Please wait a moment and try again." },
        { status: 423 } // 423 Locked
      );
    }

    try {
      const checkInDate = normalizeToStartOfDay(checkIn);
      const checkOutDate = normalizeToStartOfDay(checkOut);
      const today = normalizeToStartOfDay(new Date());

      // 3. Core validation checks
      if (checkInDate < today) {
        return NextResponse.json(
          { error: "Check-in date cannot be in the past." },
          { status: 400 }
        );
      }

      if (checkOutDate <= checkInDate) {
        return NextResponse.json(
          { error: "Checkout date must be at least one day after check-in." },
          { status: 400 }
        );
      }

      // Retrieve listing detail
      const listingIdObj = new mongoose.Types.ObjectId(listingId);
      const listing = await Listing.findById(listingIdObj);
      if (!listing) {
        return NextResponse.json(
          { error: "The requested listing does not exist." },
          { status: 404 }
        );
      }

      // Prevent hosts from booking their own listings
      if (listing.host.id.equals(userObjectId)) {
        return NextResponse.json(
          { error: "You cannot book your own property." },
          { status: 400 }
        );
      }

      const guestCount = parseInt(guests, 10);
      if (isNaN(guestCount) || guestCount < 1) {
        return NextResponse.json(
          { error: "Guest count must be a positive integer." },
          { status: 400 }
        );
      }

      if (guestCount > listing.capacity.guests) {
        return NextResponse.json(
          { error: `Guest count exceeds property capacity of ${listing.capacity.guests} guests.` },
          { status: 400 }
        );
      }

      // 4. Double-Booking Overlap Check
      // Querying active (non-cancelled) bookings that overlap requested range
      const overlappingBooking = await Booking.findOne({
        "listing.id": listingIdObj,
        status: { $in: ["pending", "confirmed"] },
        $or: [
          // A. Existing checkIn falls within the requested booking range
          { checkIn: { $lt: checkOutDate, $gte: checkInDate } },
          // B. Existing checkOut falls within the requested booking range
          { checkOut: { $gt: checkInDate, $lte: checkOutDate } },
          // C. Existing booking range fully wraps/contains the requested booking range
          { checkIn: { $lte: checkInDate }, checkOut: { $gte: checkOutDate } }
        ]
      });

      if (overlappingBooking) {
        return NextResponse.json(
          { error: "Selected dates are no longer available. Please select different check-in or checkout dates." },
          { status: 409 }
        );
      }

      // 4b. Guest Overlapping Booking Check (prevent same guest from double booking themselves)
      const overlappingGuestBooking = await Booking.findOne({
        "guest.id": userObjectId,
        status: { $in: ["pending", "confirmed"] },
        $or: [
          // A. Existing checkIn falls within the requested booking range
          { checkIn: { $lt: checkOutDate, $gte: checkInDate } },
          // B. Existing checkOut falls within the requested booking range
          { checkOut: { $gt: checkInDate, $lte: checkOutDate } },
          // C. Existing booking range fully wraps/contains the requested booking range
          { checkIn: { $lte: checkInDate }, checkOut: { $gte: checkOutDate } }
        ]
      });

      if (overlappingGuestBooking) {
        return NextResponse.json(
          { error: "You already have a confirmed booking during these dates. Please choose different dates." },
          { status: 409 }
        );
      }

      // 5. Create new booking (Extended Reference Pattern)
      const booking = await Booking.create({
        checkIn: checkInDate,
        checkOut: checkOutDate,
        totalPrice: parseFloat(totalPrice),
        status: "pending",
        listing: {
          id: listing._id,
          title: listing.title,
          city: listing.location.city,
          thumbnailUrl: listing.imageUrls[0] || ""
        },
        guest: {
          id: userObjectId,
          name: session.user.name || "Guest"
        }
      });

      return NextResponse.json(
        { success: true, bookingId: booking._id },
        { status: 201 }
      );
    } finally {
      // Always release lock
      try {
        await redis.del(lockKey);
      } catch (err) {
        console.error("Failed to release Redis booking lock:", err);
      }
    }
  } catch (error: any) {
    console.error("Booking API Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while processing your booking. Please try again." },
      { status: 500 }
    );
  }
}
