/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Schema, Document, Model } from "mongoose";
import { redis } from "../lib/redis";

export interface IBooking extends Document {
  checkIn: Date;
  checkOut: Date;
  totalPrice: number;
  status: "pending" | "confirmed" | "cancelled";
  // Extended Reference Pattern
  listing: {
    id: mongoose.Types.ObjectId;
    title: string;
    city: string;
    thumbnailUrl: string;
  };
  guest: {
    id: mongoose.Types.ObjectId;
    name: string;
  };
}

const BookingSchema: Schema = new Schema({
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
  
  listing: {
    id: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
    title: { type: String, required: true },
    city: { type: String, required: true },
    thumbnailUrl: { type: String, required: true },
  },
  guest: {
    id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
  }
}, { timestamps: true });

interface IBookingModel extends Model<IBooking> {
  syncListingBookedDates(listingId: mongoose.Types.ObjectId): Promise<void>;
}

// Optimized database indexes on heavily queried relations
BookingSchema.index({ "guest.id": 1 });
BookingSchema.index({ "listing.id": 1 });

// Helper to aggregate active bookings and synchronize the Listing bookedDates calendar cache
BookingSchema.statics.syncListingBookedDates = async function(listingId: mongoose.Types.ObjectId) {
  const Listing = mongoose.model("Listing");
  
  // Set boundary to today at UTC midnight to exclude past dates from the cache
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Fetch only active bookings (non-cancelled) ending today or in the future
  const activeBookings = await this.find({
    "listing.id": listingId,
    status: { $in: ["pending", "confirmed"] },
    checkOut: { $gte: today }
  }).select("checkIn checkOut").lean();
  
  const guestBookings = activeBookings.map((b: any) => ({
    start: b.checkIn,
    end: b.checkOut
  }));
  
  // Fetch host manually blocked dates to merge into cache
  const listing = await Listing.findById(listingId).select("hostBlockedDates").lean() as any;
  const hostBlocked = listing?.hostBlockedDates || [];

  const mergedBookedDates = [
    ...guestBookings,
    ...hostBlocked.map((d: any) => ({
      start: d.start,
      end: d.end
    }))
  ];
  
  await Listing.findByIdAndUpdate(listingId, { bookedDates: mergedBookedDates });

  // Invalidate Listing Redis Cache
  try {
    await redis.del(`listing:${listingId.toString()}`);
  } catch (err) {
    console.error("Redis cache invalidate error on booking sync:", err);
  }
};

// Hook to update listing bookedDates after save
BookingSchema.post("save", async function(this: IBooking) {
  const BookingModel = this.constructor as any;
  await BookingModel.syncListingBookedDates(this.listing.id);
});

// Hook to update listing bookedDates after deletion
BookingSchema.post("findOneAndDelete", async function(doc: any) {
  if (doc) {
    const BookingModel = mongoose.model("Booking") as any;
    await BookingModel.syncListingBookedDates(doc.listing.id);
  }
});

// Hook to update listing bookedDates after findOneAndUpdate / findByIdAndUpdate
BookingSchema.post("findOneAndUpdate", async function(this: any) {
  const query = this.getQuery();
  const BookingModel = this.model;
  const updatedDoc = await BookingModel.findOne(query).select("listing.id").lean();
  if (updatedDoc) {
    await BookingModel.syncListingBookedDates(updatedDoc.listing.id);
  }
});

const Booking: IBookingModel = (mongoose.models.Booking as any) || mongoose.model<IBooking, IBookingModel>("Booking", BookingSchema);

export default Booking;
