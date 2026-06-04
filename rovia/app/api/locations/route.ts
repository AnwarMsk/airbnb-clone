import { NextResponse } from "next/server";
import dbConnect from "../../../lib/mongoose";
import Listing from "../../../models/Listing";

export async function GET() {
  try {
    await dbConnect();

    // Use MongoDB Aggregation to group by unique locations
    const uniqueLocations = await Listing.aggregate([
      {
        $group: {
          _id: {
            city: "$location.city",
            state: "$location.state",
            country: "$location.country"
          }
        }
      },
      {
        $project: {
          _id: 0,
          city: "$_id.city",
          state: "$_id.state",
          country: "$_id.country"
        }
      },
      {
        $sort: { city: 1 }
      }
    ]);

    return NextResponse.json(uniqueLocations);
  } catch (error) {
    console.error("Failed to fetch locations:", error);
    return NextResponse.json({ error: "Failed to fetch unique locations" }, { status: 500 });
  }
}
