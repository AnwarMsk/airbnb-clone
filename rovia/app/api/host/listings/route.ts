import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import dbConnect from "../../../../lib/mongoose";
import Listing from "../../../../models/Listing";
import User from "../../../../models/User";

// GET: Fetch all listings owned by the authenticated host
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const userId = (session.user as any).id;

    const listings = await Listing.find({ "host.id": userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json(listings);
  } catch (error: any) {
    console.error("Fetch host listings error:", error);
    return NextResponse.json({ error: "Server error", details: error.message }, { status: 500 });
  }
}

// POST: Create a new listing owned by the authenticated host
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const userId = (session.user as any).id;

    // Verify host role again in DB
    const dbUser = await User.findById(userId).lean();
    if (!dbUser || !dbUser.isHost) {
      return NextResponse.json({ error: "Forbidden: Only hosts can list properties" }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      description,
      category,
      location,
      capacity,
      price,
      imageUrls,
      amenities
    } = body;

    // Validate inputs
    if (
      !title || !description || !category ||
      !location?.address || !location?.city || !location?.state || !location?.country ||
      !capacity?.guests || !capacity?.bedrooms || !capacity?.beds || !capacity?.baths ||
      !price
    ) {
      return NextResponse.json({ error: "Missing required listing fields" }, { status: 400 });
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      return NextResponse.json({ error: "Invalid nightly price value" }, { status: 400 });
    }

    // Default image if none provided
    const resolvedImageUrls = Array.isArray(imageUrls) && imageUrls.length > 0 
      ? imageUrls 
      : ["https://lh3.googleusercontent.com/aida-public/AB6AXuAxvgdPnn4hWl7swwBcfyofHm_B8RZsSXNTE34Zw4wHoKOmPugrbAYB7TCa8-obrkf9xiPdaLIAJlAB5i10uz4FGhdhGIeiIin0PtPn9bjxr5Chib7D57mLOjbQ4ys-2pSuu6ueuTa4O3WBc57097ZR7b-iG-TdHzBkecy87XI8Dn3VL5t0XyyQ-mlUNLAG-fbsYyQgWc7GZ511DiQat6GP3lBQY2Wh2xVPtOpCPLrwXl2HAMBDSMri91azSoKD8hVjK8kVFO3xdQLB"];

    const newListing = await Listing.create({
      title,
      description,
      category,
      location: {
        address: location.address,
        city: location.city,
        state: location.state,
        country: location.country
      },
      capacity: {
        guests: parseInt(capacity.guests, 10),
        bedrooms: parseInt(capacity.bedrooms, 10),
        beds: parseInt(capacity.beds, 10),
        baths: parseFloat(capacity.baths)
      },
      price: priceNum,
      imageUrls: resolvedImageUrls,
      amenities: Array.isArray(amenities) ? amenities : [],
      status: "active",
      host: {
        id: dbUser._id,
        name: dbUser.name,
        avatarUrl: dbUser.avatarUrl || "/default-avatar.svg"
      }
    });

    return NextResponse.json(newListing, { status: 201 });
  } catch (error: any) {
    console.error("Create listing error:", error);
    return NextResponse.json({ error: "Server error", details: error.message }, { status: 500 });
  }
}
