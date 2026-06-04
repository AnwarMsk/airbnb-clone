import mongoose, { Schema, Document, Model } from "mongoose";

export interface IListing extends Document {
  title: string;
  description: string;
  category: string;
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
  };
  capacity: {
    guests: number;
    bedrooms: number;
    beds: number;
    baths: number;
  };
  price: number;
  imageUrls: string[];
  amenities: string[];
  averageRating: number;
  reviewCount: number;
  bookedDates: Array<{ start: Date; end: Date }>;
  hostBlockedDates: Array<{ start: Date; end: Date }>;
  status: "active" | "paused";
  // Extended Reference Pattern
  host: {
    id: mongoose.Types.ObjectId;
    name: string;
    avatarUrl?: string;
  };
}

const ListingSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
  },
  capacity: {
    guests: { type: Number, required: true },
    bedrooms: { type: Number, required: true },
    beds: { type: Number, required: true },
    baths: { type: Number, required: true },
  },
  price: { type: Number, required: true },
  imageUrls: [{ type: String }],
  amenities: [{ type: String }],
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  bookedDates: [
    {
      start: { type: Date, required: true },
      end: { type: Date, required: true }
    }
  ],
  hostBlockedDates: [
    {
      start: { type: Date, required: true },
      end: { type: Date, required: true }
    }
  ],
  status: { type: String, enum: ["active", "paused"], default: "active" },
  host: {
    id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    avatarUrl: { type: String },
  }
}, { timestamps: true });

// Optimized database indexes on heavily queried relations and attributes
ListingSchema.index({ "location.city": 1 });
ListingSchema.index({ category: 1 });
ListingSchema.index({ "bookedDates.start": 1, "bookedDates.end": 1 });

const Listing: Model<IListing> = mongoose.models.Listing || mongoose.model<IListing>("Listing", ListingSchema);

export default Listing;
