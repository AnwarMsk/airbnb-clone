import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../auth/[...nextauth]/route";
import dbConnect from "../../../../../../lib/mongoose";
import Booking from "../../../../../../models/Booking";
import Listing from "../../../../../../models/Listing";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await dbConnect();
    const userId = (session.user as any).id;

    // Find the booking
    const booking = await Booking.findById(id);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Verify ownership of the listing associated with the booking
    const listing = await Listing.findById(booking.listing.id);
    if (!listing || listing.host.id.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden: You are not authorized to reject bookings for this listing" }, { status: 403 });
    }

    if (booking.status !== "pending" && booking.status !== "confirmed") {
      return NextResponse.json({ error: `Booking is already ${booking.status}` }, { status: 400 });
    }

    // Update status to cancelled
    booking.status = "cancelled";
    await booking.save(); // triggers post-save sync bookedDates

    return NextResponse.json({ success: true, booking });
  } catch (error: any) {
    console.error("Reject booking error:", error);
    return NextResponse.json({ error: "Server error", details: error.message }, { status: 500 });
  }
}
