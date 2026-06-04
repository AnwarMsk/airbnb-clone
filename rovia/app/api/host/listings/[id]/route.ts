import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]/route";
import dbConnect from "../../../../../lib/mongoose";
import Listing from "../../../../../models/Listing";
import Booking from "../../../../../models/Booking";
import { redis } from "../../../../../lib/redis";

export async function PUT(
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

    // Find listing and verify ownership
    const listing = await Listing.findOne({ _id: id, "host.id": userId });
    if (!listing) {
      return NextResponse.json({ error: "Listing not found or unauthorized access" }, { status: 404 });
    }

    const body = await req.json();
    const { price, status, hostBlockedDates } = body;

    // Update base price if provided
    if (price !== undefined) {
      const priceNum = parseFloat(price);
      if (isNaN(priceNum) || priceNum <= 0) {
        return NextResponse.json({ error: "Price must be a positive number" }, { status: 400 });
      }
      listing.price = priceNum;
    }

    // Update status if provided
    if (status !== undefined) {
      if (status !== "active" && status !== "paused") {
        return NextResponse.json({ error: "Status must be 'active' or 'paused'" }, { status: 400 });
      }
      listing.status = status;
    }

    // Update blocked dates overrides if provided
    if (hostBlockedDates !== undefined) {
      if (!Array.isArray(hostBlockedDates)) {
        return NextResponse.json({ error: "hostBlockedDates must be an array of date ranges" }, { status: 400 });
      }
      
      listing.hostBlockedDates = hostBlockedDates.map((range: any) => {
        if (!range.start || !range.end) {
          throw new Error("Each blocked date range must have start and end dates");
        }
        
        const start = new Date(range.start);
        const end = new Date(range.end);
        
        // Normalize to UTC start-of-day
        start.setUTCHours(0, 0, 0, 0);
        end.setUTCHours(0, 0, 0, 0);
        
        return { start, end };
      });
    }

    await listing.save();

    // Trigger Mongoose calendar cache aggregation to combine bookings and blocked dates
    await Booking.syncListingBookedDates(listing._id as any);

    // Invalidate Redis cache for listing
    try {
      await redis.del(`listing:${listing._id.toString()}`);
    } catch (err) {
      console.error("Redis cache invalidate error on host listing update:", err);
    }

    // Fetch refreshed listing document to return to client
    const updatedListing = await Listing.findById(listing._id).lean();

    return NextResponse.json(updatedListing);
  } catch (error: any) {
    console.error("Update listing detail error:", error);
    return NextResponse.json({ error: "Server error", details: error.message }, { status: 500 });
  }
}

export async function DELETE(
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

    // Find listing and verify ownership
    const listing = await Listing.findOne({ _id: id, "host.id": userId });
    if (!listing) {
      return NextResponse.json({ error: "Listing not found or unauthorized access" }, { status: 404 });
    }

    // Check for active or upcoming bookings
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const activeOrUpcomingBookings = await Booking.exists({
      "listing.id": listing._id,
      status: { $in: ["pending", "confirmed"] },
      checkOut: { $gte: today }
    });

    if (activeOrUpcomingBookings) {
      return NextResponse.json(
        { error: "Cannot delete a listing with active or upcoming reservations. Please manage or cancel them first." },
        { status: 400 }
      );
    }

    // Perform deletion
    await Listing.deleteOne({ _id: listing._id });

    // Invalidate Redis cache for listing
    try {
      await redis.del(`listing:${listing._id.toString()}`);
    } catch (err) {
      console.error("Redis cache invalidate error on host listing delete:", err);
    }

    return NextResponse.json({ success: true, message: "Listing deleted successfully." });
  } catch (error: any) {
    console.error("Delete listing error:", error);
    return NextResponse.json({ error: "Server error", details: error.message }, { status: 500 });
  }
}
