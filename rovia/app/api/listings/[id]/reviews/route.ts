import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import mongoose from "mongoose";
import dbConnect from "../../../../../lib/mongoose";
import Review from "../../../../../models/Review";
import Booking from "../../../../../models/Booking";
import Listing from "../../../../../models/Listing";
import User from "../../../../../models/User";
import { authOptions } from "../../../auth/[...nextauth]/route";

// GET reviews for a listing
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const resolvedParams = await params;
    const listingId = resolvedParams.id;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return NextResponse.json(
        { error: "Invalid listing ID format." },
        { status: 400 }
      );
    }

    const listingIdObj = new mongoose.Types.ObjectId(listingId);

    // Fetch reviews sorted by newest first
    const reviews = await Review.find({ "listing.id": listingIdObj })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(reviews, { status: 200 });
  } catch (error: any) {
    console.error("Reviews GET Error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve reviews." },
      { status: 500 }
    );
  }
}

// POST new review for a listing
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // 1. Authenticate user
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "You must be logged in to leave a review." },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const listingId = resolvedParams.id;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return NextResponse.json(
        { error: "Invalid listing ID format." },
        { status: 400 }
      );
    }

    const listingIdObj = new mongoose.Types.ObjectId(listingId);
    const userIdObj = new mongoose.Types.ObjectId((session.user as any).id);
    // 2. Parse payload
    const { rating, comment, bookingId } = await req.json();

    if (rating === undefined || comment === undefined || !bookingId) {
      return NextResponse.json(
        { error: "Rating, comment, and booking ID are required." },
        { status: 400 }
      );
    }

    const ratingVal = Number(rating);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      return NextResponse.json(
        { error: "Rating must be an integer between 1 and 5." },
        { status: 400 }
      );
    }

    const trimmedComment = String(comment).trim();
    if (trimmedComment.length < 10) {
      return NextResponse.json(
        { error: "Review comment must be at least 10 characters long." },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return NextResponse.json(
        { error: "Invalid booking ID format." },
        { status: 400 }
      );
    }

    const bookingIdObj = new mongoose.Types.ObjectId(bookingId);

    // 3. Time-Bound Eligibility Check (For the specific booking)
    const now = new Date();
    const checkOutLimit = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // 7 days ago

    const eligibleBooking = await Booking.findOne({
      _id: bookingIdObj,
      "listing.id": listingIdObj,
      "guest.id": userIdObj,
      status: { $ne: "cancelled" }, // Non-cancelled booking only
      checkIn: { $lte: now },
      checkOut: { $gte: checkOutLimit }
    });

    if (!eligibleBooking) {
      return NextResponse.json(
        { error: "You can only review a stay during your visit or up to 7 days after checkout." },
        { status: 403 }
      );
    }

    // 4. Duplicate Check (One review per booking)
    const existingReview = await Review.findOne({
      bookingId: bookingIdObj
    });

    if (existingReview) {
      return NextResponse.json(
        { error: "You have already reviewed this stay." },
        { status: 400 }
      );
    }

    // 5. Fetch user and listing details for Extended Reference Pattern integrity
    const [listing, user] = await Promise.all([
      Listing.findById(listingIdObj),
      User.findById(userIdObj)
    ]);

    if (!listing) {
      return NextResponse.json(
        { error: "The listing no longer exists." },
        { status: 404 }
      );
    }

    if (!user) {
      return NextResponse.json(
        { error: "User profile not found." },
        { status: 404 }
      );
    }

    // 6. Create Review
    const review = await Review.create({
      rating: ratingVal,
      comment: trimmedComment,
      bookingId: bookingIdObj,
      listing: {
        id: listing._id,
        title: listing.title
      },
      author: {
        id: user._id,
        name: user.name,
        avatarUrl: user.avatarUrl || "/default-avatar.svg"
      }
    });

    return NextResponse.json(
      { success: true, reviewId: review._id },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Review POST Error:", error);
    return NextResponse.json(
      { error: "Failed to submit review. Please try again." },
      { status: 500 }
    );
  }
}
