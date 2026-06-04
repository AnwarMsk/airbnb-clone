import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PropertyCard, { Property } from "../components/PropertyCard";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./api/auth/[...nextauth]/route";
import Wishlist from "../models/Wishlist";
import mongoose from "mongoose";

import dbConnect from "../lib/mongoose";
import Listing, { IListing } from "../models/Listing";
import Booking from "../models/Booking";

const categories = [
  { icon: "explore", label: "All" },
  { icon: "beach_access", label: "Beachfront" },
  { icon: "cabin", label: "Cabins" },
  { icon: "local_fire_department", label: "Trending" },
  { icon: "pool", label: "Amazing Pools" },
  { icon: "castle", label: "Mansions" },
  { icon: "forest", label: "Countryside" },
  { icon: "downhill_skiing", label: "Skiing" },
  { icon: "sailing", label: "Boats" },
];

interface HomePageProps {
  searchParams: Promise<{
    location?: string;
    guests?: string;
    category?: string;
    checkIn?: string;
    checkOut?: string;
    limit?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  await dbConnect();

  const session = await getServerSession(authOptions);
  let wishlistedIds = new Set<string>();
  if (session?.user) {
    const wishes = await Wishlist.find({
      userId: new mongoose.Types.ObjectId((session.user as any).id)
    }).select("listingId").lean();
    wishlistedIds = new Set(wishes.map((w: any) => w.listingId.toString()));
  }
  
  // Await searchParams as required in Next.js 15+ App router
  const resolvedSearchParams = await searchParams;
  const { location, guests, category, checkIn, checkOut } = resolvedSearchParams;

  // Build Mongoose filter query
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const queryFilter: any = {
    status: { $ne: "paused" }
  };

  if (category) {
    queryFilter.category = category;
  }

  // Filter listings by availability date range if both dates are provided
  if (checkIn && checkOut) {
    const checkInDate = new Date(checkIn);
    checkInDate.setUTCHours(0, 0, 0, 0);
    const checkOutDate = new Date(checkOut);
    checkOutDate.setUTCHours(0, 0, 0, 0);

    if (checkInDate < checkOutDate) {
      const overlappingBookings = await Booking.find({
        status: { $in: ["pending", "confirmed"] },
        $or: [
          { checkIn: { $lt: checkOutDate, $gte: checkInDate } },
          { checkOut: { $gt: checkInDate, $lte: checkOutDate } },
          { checkIn: { $lte: checkInDate }, checkOut: { $gte: checkOutDate } }
        ]
      }).select("listing.id").lean();

      const blockedListingIds = overlappingBookings.map((b: any) => b.listing.id.toString());
      if (blockedListingIds.length > 0) {
        queryFilter._id = { $nin: blockedListingIds };
      }
    }
  }

  if (location) {
    const parts = location.split(",").map((p) => p.trim());
    if (parts.length > 1) {
      // Concatenated term search: city + country (e.g. "Bali, Indonesia")
      const cityQuery = parts[0];
      const countryQuery = parts[parts.length - 1];
      queryFilter["location.city"] = { $regex: cityQuery, $options: "i" };
      queryFilter["location.country"] = { $regex: countryQuery, $options: "i" };
    } else {
      // Single term search
      queryFilter.$or = [
        { "location.city": { $regex: location, $options: "i" } },
        { "location.country": { $regex: location, $options: "i" } }
      ];
    }
  }

  if (guests) {
    const guestNum = parseInt(guests, 10);
    if (!isNaN(guestNum)) {
      // Find properties with capacity >= requested guests
      queryFilter["capacity.guests"] = { $gte: guestNum };
    }
  }

  // Parse limit from search parameters
  const limitParam = resolvedSearchParams.limit;
  const limitNum = limitParam ? parseInt(limitParam, 10) : 8;

  // Fetch filtered listings using lean() with limit
  const dbListings = await Listing.find(queryFilter).limit(limitNum).lean();
  const totalMatchingListings = await Listing.countDocuments(queryFilter);
  
  // Serialize to match PropertyCard props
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

  // Helper to build category links retaining existing location/guests query params
  const buildCategoryLink = (label: string) => {
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (guests) params.set("guests", guests);
    
    // Toggle behavior: de-activate if clicked again or if clicking "All"
    if (label === "All" || category === label) {
      params.delete("category");
    } else {
      params.set("category", label);
    }
    
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  };

  const buildShowMoreLink = () => {
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (guests) params.set("guests", guests);
    if (category) params.set("category", category);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    
    const nextLimit = limitNum + 8;
    params.set("limit", nextLimit.toString());
    
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  };

  const activeCategory = category || "All";

  // Separate standard categories from Trending
  const standardCategories = categories.filter((cat) => cat.label !== "Trending");
  const trendingCategory = categories.find((cat) => cat.label === "Trending");

  return (
    <>
      <Navbar variant="home" />
      
      <main className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg">
        {/* Category Bar */}
        <div className="flex items-center justify-between gap-4 pb-4 mb-stack-md border-b border-surface-container-high w-full">
          {/* Scrolling standard categories */}
          <div className="flex items-center gap-8 overflow-x-auto no-scrollbar flex-grow pr-4">
            {standardCategories.map((cat) => {
              const isActive = activeCategory === cat.label;
              return (
                <Link 
                  key={cat.label}
                  href={buildCategoryLink(cat.label)}
                  className={`flex flex-col items-center gap-2 min-w-max pb-2 transition-all border-b-2 ${
                    isActive 
                      ? "text-primary border-primary" 
                      : "text-on-surface-variant border-transparent hover:text-on-surface hover:border-surface-variant"
                  }`}
                >
                  <span className="material-symbols-outlined text-2xl">{cat.icon}</span>
                  <span className="font-label-sm text-label-sm font-semibold">{cat.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Separator and separated Trending category */}
          {trendingCategory && (
            <div className="flex items-center pl-6 border-l border-surface-container-high shrink-0">
              {(() => {
                const isActive = activeCategory === trendingCategory.label;
                return (
                  <Link 
                    href={buildCategoryLink(trendingCategory.label)}
                    className={`flex flex-col items-center gap-2 min-w-max pb-2 transition-all border-b-2 ${
                      isActive 
                        ? "text-primary border-primary" 
                        : "text-on-surface-variant border-transparent hover:text-on-surface hover:border-surface-variant"
                    }`}
                  >
                    <span className="material-symbols-outlined text-2xl">{trendingCategory.icon}</span>
                    <span className="font-label-sm text-label-sm font-semibold">{trendingCategory.label}</span>
                  </Link>
                );
              })()}
            </div>
          )}
        </div>

        {/* Property Grid */}
        {properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-desktop mt-stack-lg animate-in fade-in duration-300">
            {properties.map((property, idx) => (
              <PropertyCard 
                key={property.id} 
                property={property} 
                priority={idx < 4} 
                isWishlisted={wishlistedIds.has(property.id)} 
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="material-symbols-outlined text-6xl text-surface-dim mb-4">search_off</span>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">No properties found</h3>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
              We couldn&apos;t find any properties matching your exact search criteria. Try modifying your filters or clearing them.
            </p>
            <Link href="/" className="mt-6 px-6 py-3 rounded-full bg-primary text-on-primary font-label-md font-semibold hover:bg-surface-tint transition-all hover:scale-105 active:scale-95 shadow-soft">
              Clear all filters
            </Link>
          </div>
        )}

        {properties.length > 0 && properties.length < totalMatchingListings && (
          <div className="flex justify-center mt-stack-xl">
            <Link
              href={buildShowMoreLink()}
              scroll={false}
              className="font-label-md text-label-md font-bold text-on-surface border border-on-surface px-6 py-3 rounded-xl hover:bg-surface-container-low transition-colors shadow-soft"
            >
              Show more
            </Link>
          </div>
        )}
      </main>

      <Footer variant="home" />
    </>
  );
}
