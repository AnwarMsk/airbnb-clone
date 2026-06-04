/* eslint-disable @typescript-eslint/no-explicit-any */
import Image from "next/image";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth/next";
import mongoose from "mongoose";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ImageGallery from "../../../components/ImageGallery";
import BookingWidget from "../../../components/BookingWidget";
import ReviewsSection from "../../../components/ReviewsSection";
import dbConnect from "../../../lib/mongoose";
import Listing from "../../../models/Listing";
import Booking from "../../../models/Booking";
import Review from "../../../models/Review";
import Wishlist from "../../../models/Wishlist";
import ListingActions from "../../../components/ListingActions";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import { redis } from "../../../lib/redis";

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  // Await the params as required in Next.js 15+ App router
  const resolvedParams = await params;
  const { id } = resolvedParams;

  await dbConnect();

  let listing = null;
  const cacheKey = `listing:${id}`;

  try {
    const cachedListing = await redis.get(cacheKey);
    if (cachedListing) {
      listing = JSON.parse(cachedListing);
    }
  } catch (err) {
    console.error("Redis read error on listing detail page:", err);
  }

  if (!listing) {
    try {
      listing = await Listing.findById(id).lean() as any;
      if (listing) {
        const serialized = JSON.parse(JSON.stringify(listing));
        await redis.set(cacheKey, JSON.stringify(serialized), "EX", 3600); // 1 hour TTL
      }
    } catch {
      listing = null;
    }
  }

  if (!listing) {
    notFound();
  }

  // 1. Fetch listing reviews sorted by newest first
  const dbReviews = await Review.find({ "listing.id": listing._id })
    .sort({ createdAt: -1 })
    .lean();

  const serializedReviews = dbReviews.map((r: any) => ({
    _id: r._id.toString(),
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
    author: {
      id: r.author.id.toString(),
      name: r.author.name,
      avatarUrl: r.author.avatarUrl || "/default-avatar.svg"
    }
  }));

  // 2. Fetch session and check user review eligibility (with 7-day checkout bounds check)
  const session = await getServerSession(authOptions);
  let isEligible = false;
  let eligibleBookingId = "";
  let hasReviewed = false;
  let initialIsFavorite = false;

  if (session?.user) {
    const userIdObj = new mongoose.Types.ObjectId((session.user as any).id);
    
    // Find all bookings matching the time-bound policy
    const now = new Date();
    const checkOutLimit = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // 7 days ago

    const eligibleBookings = await Booking.find({
      "listing.id": listing._id,
      "guest.id": userIdObj,
      status: { $ne: "cancelled" },
      checkIn: { $lte: now },
      checkOut: { $gte: checkOutLimit }
    }).sort({ checkOut: -1 });

    // Find the first eligible booking that has not been reviewed yet
    for (const booking of eligibleBookings) {
      const alreadyReviewed = await Review.exists({ bookingId: booking._id });
      if (!alreadyReviewed) {
        isEligible = true;
        eligibleBookingId = booking._id.toString();
        break;
      }
    }

    // Check if the guest has reviewed any stay on this listing
    hasReviewed = await Review.exists({
      "listing.id": listing._id,
      "author.id": userIdObj
    }) !== null;

    // Check if the listing is saved in the user's wishlist
    initialIsFavorite = await Wishlist.exists({
      userId: userIdObj,
      listingId: listing._id
    }) !== null;
  }

  // Fetch logged-in user's own bookings to block overlapping dates on calendar
  let userBookedDates: { start: string; end: string }[] = [];
  if (session?.user) {
    const userIdObj = new mongoose.Types.ObjectId((session.user as any).id);
    const userBookings = await Booking.find({
      "guest.id": userIdObj,
      status: { $in: ["pending", "confirmed"] }
    }).select("checkIn checkOut").lean();
    
    userBookedDates = userBookings.map((b: any) => ({
      start: b.checkIn instanceof Date ? b.checkIn.toISOString() : new Date(b.checkIn).toISOString(),
      end: b.checkOut instanceof Date ? b.checkOut.toISOString() : new Date(b.checkOut).toISOString()
    }));
  }

  // Combine listing's booked dates and guest's busy dates
  const combinedBookedDates = [
    ...(listing.bookedDates || []).map((d: any) => ({
      start: d.start instanceof Date ? d.start.toISOString() : new Date(d.start).toISOString(),
      end: d.end instanceof Date ? d.end.toISOString() : new Date(d.end).toISOString()
    })),
    ...userBookedDates
  ];

  const isHost = session?.user ? (listing.host.id.toString() === (session.user as any).id) : false;

  return (
    <>
      <Navbar variant="home" />

      {/* Main Content Canvas */}
      <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg">
        {/* Header Section */}
        <header className="mb-stack-lg flex flex-col gap-stack-sm">
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
            {listing.title}
          </h1>
          <div className="flex items-center justify-between text-on-surface-variant">
            <div className="flex items-center gap-stack-md flex-wrap">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined icon-fill text-primary text-[20px]">star</span>
                <span className="font-label-md text-label-md text-on-surface">
                  {listing.averageRating > 0 ? listing.averageRating.toFixed(2) : "New"}
                </span>
                <a href="#reviews-section" className="font-body-sm text-body-sm underline cursor-pointer hover:text-primary transition-colors">
                  ({listing.reviewCount} review{listing.reviewCount !== 1 ? "s" : ""})
                </a>
              </div>
              <span className="hidden md:inline text-surface-dim">•</span>
              <div className="flex items-center gap-1 text-on-surface-variant font-medium text-body-md">
                <span className="material-symbols-outlined text-[20px]">location_on</span>
                <span>
                  {listing.location.city}, {listing.location.state}, {listing.location.country}
                </span>
              </div>
            </div>
            <ListingActions
              listingId={listing._id.toString()}
              initialIsFavorite={initialIsFavorite}
            />
          </div>
        </header>

        <ImageGallery images={listing.imageUrls} />

        {/* Main Content & Sidebar Layout */}
        <div className="flex flex-col lg:flex-row gap-gutter-desktop">
          {/* Left Column: Details */}
          <div className="w-full lg:w-2/3 flex flex-col gap-stack-lg">
            {/* Room Info Summary */}
            <div className="flex flex-wrap gap-stack-md text-on-surface font-body-lg text-body-lg pb-stack-lg border-b border-surface-variant">
              <span>{listing.capacity.guests} guests</span>
              <span className="text-surface-dim">•</span>
              <span>{listing.capacity.bedrooms} bedrooms</span>
              <span className="text-surface-dim">•</span>
              <span>{listing.capacity.beds} beds</span>
              <span className="text-surface-dim">•</span>
              <span>{listing.capacity.baths} baths</span>
            </div>

            {/* Host Profile */}
            <div className="flex items-center gap-stack-md pb-stack-lg border-b border-surface-variant">
              <Image 
                src={listing.host.avatarUrl || "/default-avatar.svg"} 
                alt={`${listing.host.name} Avatar`} 
                width={56} 
                height={56} 
                className="rounded-full object-cover border-2 border-surface-variant" 
              />
              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface">Hosted by {listing.host.name}</h3>
                <div className="flex items-center gap-2 text-on-surface-variant font-body-sm text-body-sm">
                  <span className="material-symbols-outlined text-[16px] text-primary">workspace_premium</span>
                  <span>Superhost • 5 years hosting</span>
                </div>
              </div>
            </div>

            {/* Property Description */}
            <div className="flex flex-col gap-stack-md pb-stack-lg border-b border-surface-variant">
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {listing.description}
              </p>
              <button type="button" className="text-primary font-label-md text-label-md flex items-center gap-1 w-fit mt-2 hover:underline">
                Show more <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>

            {/* Amenities */}
            <div className="flex flex-col gap-stack-md pb-stack-lg border-b border-surface-variant">
              <h2 className="font-headline-md text-headline-md text-on-surface mb-2">What this place offers</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
                {listing.amenities.slice(0, 6).map((amenity: string) => (
                  <div key={amenity} className="flex items-center gap-4 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[24px]">check_circle</span>
                    <span className="font-body-md text-body-md">{amenity}</span>
                  </div>
                ))}
              </div>
              <button type="button" className="mt-4 px-6 py-3 rounded-[16px] border border-outline text-on-surface font-label-md text-label-md w-fit hover:bg-surface-variant transition-colors">
                Show all {listing.amenities.length} amenities
              </button>
            </div>
          </div>

          {/* Right Column: Sticky Reservation Card */}
          <div className="w-full lg:w-1/3 relative" id="booking-widget-card">
            <BookingWidget
              listingId={listing._id.toString()}
              price={listing.price}
              maxGuests={listing.capacity.guests}
              bookedDates={combinedBookedDates}
              averageRating={listing.averageRating || 0}
              reviewCount={listing.reviewCount || 0}
              isHost={isHost}
            />
          </div>
        </div>

        {/* Reviews Section */}
        <div id="reviews-section" className="mt-stack-lg pt-stack-lg border-t border-surface-variant scroll-mt-24">
          <ReviewsSection
            listingId={listing._id.toString()}
            initialReviews={serializedReviews}
            isEligible={isEligible}
            eligibleBookingId={eligibleBookingId}
            hasReviewed={hasReviewed}
          />
        </div>
      </main>

      {/* Mobile Sticky Booking Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-surface-variant px-margin-mobile py-4 flex justify-between items-center z-40 pb-safe shadow-[0_-8px_20px_-10px_rgba(0,0,0,0.1)]">
        <div>
          <div className="font-headline-md text-headline-md text-on-surface"><span className="font-bold">${listing.price}</span> <span className="font-body-sm text-on-surface-variant font-normal">night</span></div>
          <div className="font-body-sm text-body-sm text-on-surface underline">Flexible Dates</div>
        </div>
        {isHost ? (
          <a href="/host/listings" className="bg-primary text-on-primary px-8 py-3 rounded-xl font-label-md font-semibold hover:bg-surface-tint transition-colors flex items-center justify-center">
            Manage Listing
          </a>
        ) : (
          <a href="#booking-widget-card" className="bg-primary text-on-primary px-8 py-3 rounded-xl font-label-md font-semibold hover:bg-surface-tint transition-colors flex items-center justify-center">
            Reserve
          </a>
        )}
      </div>

      <Footer variant="home" />
    </>
  );
}
