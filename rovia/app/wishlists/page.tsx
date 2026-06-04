import { getServerSession } from "next-auth/next";
import Link from "next/link";
import dbConnect from "../../lib/mongoose";
import Wishlist from "../../models/Wishlist";
import Listing, { IListing } from "../../models/Listing";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import WishlistGallery from "../../components/WishlistGallery";
import { Property } from "../../components/PropertyCard";
import { authOptions } from "../api/auth/[...nextauth]/route";

export default async function WishlistsPage() {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return (
      <>
        <Navbar variant="home" />
        <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-20 flex flex-col items-center justify-center text-center animate-in fade-in duration-300">
          <span className="material-symbols-outlined text-6xl text-surface-dim mb-4 icon-fill">favorite</span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold mb-2">Log in to view wishlists</h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md mb-8">
            You can create, view, or edit your wishlists once you sign in to your LuxeStay account.
          </p>
          <Link
            href="/auth?callbackUrl=/wishlists"
            className="px-8 py-3.5 rounded-full bg-primary hover:bg-surface-tint text-on-primary font-label-md font-bold transition-all hover:scale-105 active:scale-95 shadow-soft"
          >
            Log in / Sign up
          </Link>
        </main>
        <Footer variant="home" />
      </>
    );
  }

  // 1. Fetch saved wishes
  const userId = (session.user as any).id;
  const wishes = await Wishlist.find({ userId }).select("listingId").lean();
  const listingIds = wishes.map((w: any) => w.listingId);

  // 2. Query listings
  const dbListings = await Listing.find({ _id: { $in: listingIds } }).lean();

  // 3. Map to PropertyCard format
  const properties: Property[] = (dbListings as unknown as IListing[]).map((listing) => {
    // Generate a consistent pseudo-random distance based on the ObjectId string
    const idStr = listing._id.toString();
    let hash = 0;
    for (let i = 0; i < idStr.length; i++) {
      hash = idStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    const distanceVal = Math.abs(hash % 4500) + 120; // range 120 - 4620 miles
    const distance = `${distanceVal.toLocaleString()} miles away`;

    // Find the next available 5-day range starting from tomorrow
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkInDate = new Date(today.getTime() + 24 * 60 * 60 * 1000); // tomorrow
    let rangeStr = "Flexible Dates";

    const booked = listing.bookedDates || [];
    for (let day = 0; day < 90; day++) {
      const candidateCheckIn = new Date(checkInDate.getTime() + day * 24 * 60 * 60 * 1000);
      const candidateCheckOut = new Date(candidateCheckIn.getTime() + 5 * 24 * 60 * 60 * 1000);

      const isOverlapping = booked.some((b: any) => {
        const start = new Date(b.start);
        const end = new Date(b.end);
        return (
          (candidateCheckIn < end && candidateCheckIn >= start) ||
          (candidateCheckOut > start && candidateCheckOut <= end) ||
          (candidateCheckIn <= start && candidateCheckOut >= end)
        );
      });

      if (!isOverlapping) {
        const startStr = candidateCheckIn.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        let endStr;
        if (candidateCheckIn.getMonth() === candidateCheckOut.getMonth()) {
          endStr = candidateCheckOut.getDate().toString();
        } else {
          endStr = candidateCheckOut.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        }
        rangeStr = `${startStr} – ${endStr}`;
        break;
      }
    }

    return {
      id: idStr,
      title: listing.title,
      location: `${listing.location.city}, ${listing.location.country}`,
      rating: listing.averageRating || 0,
      distance,
      dates: rangeStr,
      price: listing.price,
      imageUrls: listing.imageUrls
    };
  });

  return (
    <>
      <Navbar variant="home" />

      <main className="flex-grow w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg min-h-[60vh]">
        <header className="mb-stack-lg">
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface font-bold">
            Wishlists
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 font-medium">
            Properties you liked and saved
          </p>
        </header>

        <WishlistGallery initialProperties={properties} />
      </main>

      <Footer variant="home" />
    </>
  );
}
