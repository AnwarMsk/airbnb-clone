import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../auth/[...nextauth]/route";
import dbConnect from "../../../../../../lib/mongoose";
import Review from "../../../../../../models/Review";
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

    // Find the review
    const review = await Review.findById(id);
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    // Verify ownership of the listing associated with this review
    const listing = await Listing.findById(review.listing.id);
    if (!listing || listing.host.id.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden: You are not authorized to reply to reviews for this listing" }, { status: 403 });
    }

    const body = await req.json();
    const { comment } = body;

    if (!comment || comment.trim().length === 0) {
      return NextResponse.json({ error: "Reply comment cannot be empty." }, { status: 400 });
    }

    // Save reply
    review.hostReply = {
      comment: comment.trim(),
      createdAt: new Date()
    };
    
    await review.save();

    return NextResponse.json({ success: true, review });
  } catch (error: any) {
    console.error("Host review reply error:", error);
    return NextResponse.json({ error: "Server error", details: error.message }, { status: 500 });
  }
}
