import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import dbConnect from "../../../lib/mongoose";
import Listing from "../../../models/Listing";
import Review from "../../../models/Review";
import HostReviewsList from "../../../components/HostReviewsList";

export default async function HostReviewsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/auth");
  }

  await dbConnect();
  const userId = (session.user as any).id;

  // 1. Fetch listings owned by host
  const hostListings = await Listing.find({ "host.id": userId }).lean() as any[];
  const listingIds = hostListings.map((l) => l._id);

  // 2. Fetch reviews left on these listings
  const dbReviews = await Review.find({
    "listing.id": { $in: listingIds },
  })
    .sort({ createdAt: -1 })
    .lean() as any[];

  // Serialize objects for client-side rendering safety
  const serializedListings = hostListings.map((l) => ({
    _id: l._id.toString(),
    title: l.title,
  }));

  const serializedReviews = dbReviews.map((r) => ({
    _id: r._id.toString(),
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
    listing: {
      id: r.listing.id.toString(),
      title: r.listing.title,
    },
    author: {
      id: r.author.id.toString(),
      name: r.author.name,
      avatarUrl: r.author.avatarUrl || "/default-avatar.svg",
    },
    hostReply: r.hostReply
      ? {
          comment: r.hostReply.comment,
          createdAt: r.hostReply.createdAt.toISOString(),
        }
      : null,
  }));

  return (
    <HostReviewsList
      initialReviews={serializedReviews}
      listings={serializedListings}
    />
  );
}
