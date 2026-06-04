import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReview extends Document {
  rating: number;
  comment: string;
  bookingId: mongoose.Types.ObjectId;
  listing: {
    id: mongoose.Types.ObjectId;
    title: string;
  };
  author: {
    id: mongoose.Types.ObjectId;
    name: string;
    avatarUrl?: string;
  };
  hostReply?: {
    comment: string;
    createdAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface IReviewModel extends Model<IReview> {
  calculateAverageRating(listingId: mongoose.Types.ObjectId): Promise<void>;
}

const ReviewSchema: Schema = new Schema({
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
  listing: {
    id: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
    title: { type: String, required: true }
  },
  author: {
    id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    avatarUrl: { type: String }
  },
  hostReply: {
    comment: { type: String },
    createdAt: { type: Date }
  }
}, { timestamps: true });

// Optimize indexes for retrieval
ReviewSchema.index({ "listing.id": 1, createdAt: -1 });
ReviewSchema.index({ "author.id": 1 });
ReviewSchema.index({ bookingId: 1 }, { unique: true });

// Aggregation static method to calculate average rating and review count
ReviewSchema.statics.calculateAverageRating = async function(listingId: mongoose.Types.ObjectId) {
  const stats = await this.aggregate([
    { $match: { "listing.id": listingId } },
    {
      $group: {
        _id: "$listing.id",
        numberOfRatings: { $sum: 1 },
        avgRating: { $avg: "$rating" }
      }
    }
  ]);

  const Listing = mongoose.model("Listing");

  if (stats.length > 0) {
    await Listing.findByIdAndUpdate(listingId, {
      reviewCount: stats[0].numberOfRatings,
      averageRating: parseFloat(stats[0].avgRating.toFixed(2))
    });
  } else {
    await Listing.findByIdAndUpdate(listingId, {
      reviewCount: 0,
      averageRating: 0
    });
  }
};

// Hook to update ratings on save
ReviewSchema.post("save", async function(this: IReview) {
  const ReviewModel = this.constructor as any;
  await ReviewModel.calculateAverageRating(this.listing.id);
});

// Hook to update ratings on delete
ReviewSchema.post("findOneAndDelete", async function(doc: any) {
  if (doc) {
    const ReviewModel = mongoose.model("Review") as any;
    await ReviewModel.calculateAverageRating(doc.listing.id);
  }
});

// Hook to update ratings on findOneAndUpdate / findByIdAndUpdate
ReviewSchema.post("findOneAndUpdate", async function(this: any) {
  const query = this.getQuery();
  const ReviewModel = this.model;
  const updatedDoc = await ReviewModel.findOne(query).select("listing.id").lean();
  if (updatedDoc) {
    await ReviewModel.calculateAverageRating(updatedDoc.listing.id);
  }
});

const Review: IReviewModel = (mongoose.models.Review as any) || mongoose.model<IReview, IReviewModel>("Review", ReviewSchema);

export default Review;
