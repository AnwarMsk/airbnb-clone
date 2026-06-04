import mongoose, { Schema, Document, Model } from "mongoose";

export interface IWishlist extends Document {
  userId: mongoose.Types.ObjectId;
  listingId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const WishlistSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  listingId: { type: Schema.Types.ObjectId, ref: "Listing", required: true }
}, { timestamps: true });

// Compound index to guarantee uniqueness of user-listing wishlists
WishlistSchema.index({ userId: 1, listingId: 1 }, { unique: true });

// Prevent development model caching error
if (process.env.NODE_ENV === "development") {
  delete mongoose.models.Wishlist;
}

const Wishlist: Model<IWishlist> = mongoose.models.Wishlist || mongoose.model<IWishlist>("Wishlist", WishlistSchema);

export default Wishlist;
