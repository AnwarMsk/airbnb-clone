import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import mongoose from "mongoose";
import dbConnect from "../../../lib/mongoose";
import Wishlist from "../../../models/Wishlist";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET() {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json([], { status: 200 }); // Return empty array for anonymous users
    }

    const userId = new mongoose.Types.ObjectId((session.user as any).id);
    const wishlistItems = await Wishlist.find({ userId }).select("listingId").lean();
    
    const heartedIds = wishlistItems.map((item: any) => item.listingId.toString());

    return NextResponse.json(heartedIds, { status: 200 });
  } catch (error: any) {
    console.error("Wishlist GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch wishlist." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "You must be logged in to save properties." },
        { status: 401 }
      );
    }

    const { listingId } = await req.json();
    if (!listingId) {
      return NextResponse.json(
        { error: "Listing ID is required." },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return NextResponse.json(
        { error: "Invalid listing ID format." },
        { status: 400 }
      );
    }

    const userId = new mongoose.Types.ObjectId((session.user as any).id);
    const listingIdObj = new mongoose.Types.ObjectId(listingId);

    const existingWish = await Wishlist.findOne({ userId, listingId: listingIdObj });

    if (existingWish) {
      await Wishlist.deleteOne({ _id: existingWish._id });
      return NextResponse.json(
        { wishlisted: false, message: "Removed from wishlist." },
        { status: 200 }
      );
    } else {
      await Wishlist.create({ userId, listingId: listingIdObj });
      return NextResponse.json(
        { wishlisted: true, message: "Saved to wishlist." },
        { status: 201 }
      );
    }
  } catch (error: any) {
    console.error("Wishlist POST Error:", error);
    return NextResponse.json(
      { error: "Failed to update wishlist. Please try again." },
      { status: 500 }
    );
  }
}
