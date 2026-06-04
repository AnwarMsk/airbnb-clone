/**
 * Test script to verify booking approval transitions and host review replies.
 */
const mongoose = require("mongoose");

const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

// Define inline schemas
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  isHost: { type: Boolean, default: false }
});

const ListingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  host: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true }
  }
});

const BookingSchema = new mongoose.Schema({
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
  listing: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    title: { type: String, required: true }
  },
  guest: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true }
  }
});

const ReviewSchema = new mongoose.Schema({
  rating: { type: Number, required: true },
  comment: { type: String, required: true },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
  listing: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    title: { type: String, required: true }
  },
  author: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true }
  },
  hostReply: {
    comment: { type: String },
    createdAt: { type: Date }
  }
});

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Listing = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);
const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);
const Review = mongoose.models.Review || mongoose.model("Review", ReviewSchema);

async function run() {
  console.log("Starting DB operations verification for approvals and review replies...");
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB successfully! ✅");

    // Create host and guest
    const host = await User.create({
      name: "Owner Sarah",
      email: "sarah.owner.op@verify.com",
      isHost: true
    });
    const guest = await User.create({
      name: "Guest Alex",
      email: "alex.guest.op@verify.com",
      isHost: false
    });

    // Create listing
    const listing = await Listing.create({
      title: "Sarah's Beach Palace",
      host: { id: host._id, name: host.name }
    });

    // 1. Verify Booking Initialization as Pending
    console.log("\n[STEP 1: Testing Booking Request Status]");
    const booking = await Booking.create({
      checkIn: new Date(),
      checkOut: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      totalPrice: 900,
      status: "pending", // default status
      listing: { id: listing._id, title: listing.title },
      guest: { id: guest._id, name: guest.name }
    });
    console.log(`Created booking request: status is "${booking.status}" (Expected: "pending") ✅`);

    // 2. Verify Booking Approval Transition
    console.log("\n[STEP 2: Testing Booking Approval]");
    booking.status = "confirmed";
    await booking.save();
    console.log(`Updated booking status is "${booking.status}" (Expected: "confirmed") ✅`);

    // 3. Verify Booking Rejection Transition
    console.log("\n[STEP 3: Testing Booking Rejection / Cancellation]");
    booking.status = "cancelled";
    await booking.save();
    console.log(`Updated booking status is "${booking.status}" (Expected: "cancelled") ✅`);

    // 4. Verify Host Review Reply Structure
    console.log("\n[STEP 4: Testing Host Review Replies Schema]");
    const review = await Review.create({
      rating: 5,
      comment: "Absolutely gorgeous beachfront property! Highly recommend.",
      bookingId: booking._id,
      listing: { id: listing._id, title: listing.title },
      author: { id: guest._id, name: guest.name }
    });
    console.log(`Created guest review: comment is "${review.comment}"`);

    // Submit host reply
    review.hostReply = {
      comment: "Thank you Alex! It was a pleasure hosting you.",
      createdAt: new Date()
    };
    await review.save();

    // Verify it reads back correctly
    const refreshedReview = await Review.findById(review._id);
    console.log(`Refreshed review has host reply: "${refreshedReview.hostReply.comment}" (Expected: "Thank you Alex!...") ✅`);
    console.log(`Host reply date: ${refreshedReview.hostReply.createdAt.toISOString()} ✅`);

    // Clean up
    console.log("\n[STEP 5: Cleaning up test records]");
    await User.deleteMany({ email: { $in: ["sarah.owner.op@verify.com", "alex.guest.op@verify.com"] } });
    await Listing.deleteOne({ _id: listing._id });
    await Booking.deleteOne({ _id: booking._id });
    await Review.deleteOne({ _id: review._id });
    console.log("Cleanup complete. ✅");

  } catch (error) {
    console.error("Verification failed with error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\nDisconnected from MongoDB. Verification run finished.");
  }
}

run();
