import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import mongoose from "mongoose";
import dbConnect from "../../../../lib/mongoose";
import Booking from "../../../../models/Booking";
import { authOptions } from "../../auth/[...nextauth]/route";

const normalizeToStartOfDay = (dateInput: Date | string) => {
  const d = new Date(dateInput);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // 1. Authenticate user session
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "You must be logged in to cancel a reservation." },
        { status: 401 }
      );
    }

    // Await params as required in Next.js 15+ App router
    const resolvedParams = await params;
    const bookingId = resolvedParams.id;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return NextResponse.json(
        { error: "Invalid booking ID format." },
        { status: 400 }
      );
    }

    const bookingIdObj = new mongoose.Types.ObjectId(bookingId);

    // 2. Fetch the booking
    const booking = await Booking.findById(bookingIdObj);
    if (!booking) {
      return NextResponse.json(
        { error: "Reservation not found." },
        { status: 404 }
      );
    }

    // 3. Security Boundary: Verify guest ownership
    const guestIdStr = booking.guest.id.toString();
    const sessionIdStr = (session.user as any).id.toString();

    if (guestIdStr !== sessionIdStr) {
      return NextResponse.json(
        { error: "You do not have permission to cancel this reservation." },
        { status: 403 }
      );
    }

    // 4. Cancellation Rules Check (Check-in must be at least 24 hours in the future)
    const checkInTime = new Date(booking.checkIn).getTime();
    const nowTime = new Date().getTime();

    if (checkInTime - nowTime < 24 * 60 * 60 * 1000) {
      return NextResponse.json(
        { error: "You cannot cancel a stay starting today or in the past. Cancellations must be made at least 24 hours in advance." },
        { status: 400 }
      );
    }

    // 5. Update booking status to 'cancelled' (triggers Mongoose findOneAndUpdate hook to free Listing dates cache)
    await Booking.findByIdAndUpdate(bookingIdObj, { status: "cancelled" }, { new: true });

    return NextResponse.json(
      { success: true, message: "Reservation cancelled successfully." },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Booking DELETE Error:", error);
    return NextResponse.json(
      { error: "Failed to cancel reservation. Please try again." },
      { status: 500 }
    );
  }
}
