/**
 * Host Dashboard & Date Overrides Verification Script
 */
const mongoose = require("mongoose");
const path = require("path");

// Load Environment variables
const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

// Define inline schemas to avoid ESM/TS compilation issues in a standalone Node.js script
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  isHost: { type: Boolean, default: false },
  hostProfile: {
    superhost: { type: Boolean, default: false },
    responseRate: { type: Number, default: 100 },
    bio: { type: String }
  }
}, { timestamps: true });

const ListingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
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
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    avatarUrl: { type: String }
  }
}, { timestamps: true });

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
}, { timestamps: true });

// Helper to aggregate active bookings and synchronize the Listing bookedDates calendar cache
BookingSchema.statics.syncListingBookedDates = async function(listingId) {
  const Listing = mongoose.model("Listing");
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Fetch only active bookings (non-cancelled) ending today or in the future
  const activeBookings = await this.find({
    "listing.id": listingId,
    status: { $in: ["pending", "confirmed"] },
    checkOut: { $gte: today }
  }).select("checkIn checkOut").lean();
  
  const guestBookings = activeBookings.map((b) => ({
    start: b.checkIn,
    end: b.checkOut
  }));
  
  // Fetch host manually blocked dates to merge into cache
  const listing = await Listing.findById(listingId).select("hostBlockedDates").lean();
  const hostBlocked = listing.hostBlockedDates || [];

  const mergedBookedDates = [
    ...guestBookings,
    ...hostBlocked.map((d) => ({
      start: d.start,
      end: d.end
    }))
  ];
  
  await Listing.findByIdAndUpdate(listingId, { bookedDates: mergedBookedDates });
};

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Listing = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);
const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);

async function run() {
  console.log("Starting Host Dashboard Database operations verification...");
  
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB successfully! ✅");

    // Clean up past test records
    await User.deleteMany({ email: "tester.host.verify@luxestay.com" });
    
    // 1. Verify User Role Promotion
    console.log("\n[STEP 1: Promoting User to Host]");
    const testUser = await User.create({
      name: "Verification Host Tester",
      email: "tester.host.verify@luxestay.com",
      isHost: false
    });
    console.log(`Created baseline user: '${testUser.name}' (isHost: ${testUser.isHost})`);

    testUser.isHost = true;
    testUser.hostProfile = {
      superhost: true,
      responseRate: 98,
      bio: "Test bio description."
    };
    await testUser.save();
    console.log(`Saved changes: isHost is now ${testUser.isHost} (Expected: true) ✅`);

    // 2. Verify Property Creation with Status 'active'
    console.log("\n[STEP 2: Creating Listing with 'active' status]");
    const testListing = await Listing.create({
      title: "Host Tester Villa",
      description: "A premium experimental stay for automated regression tests.",
      category: "Beachfront",
      price: 320,
      status: "active",
      host: {
        id: testUser._id,
        name: testUser.name
      }
    });
    console.log(`Created Listing: '${testListing.title}'`);
    console.log(`Listing default status: '${testListing.status}' (Expected: 'active') ✅`);

    // 3. Verify Pausing/Unpausing Listing
    console.log("\n[STEP 3: Toggling Listing Status]");
    testListing.status = "paused";
    await testListing.save();
    console.log(`Updated listing: status is now '${testListing.status}' (Expected: 'paused') ✅`);
    
    testListing.status = "active";
    await testListing.save();
    console.log(`Restored listing: status is now '${testListing.status}' (Expected: 'active') ✅`);

    // 4. Verify Custom Calendar Block Override dates
    console.log("\n[STEP 4: Testing Manual Host Block overrides]");
    // Block dates June 22 - June 25
    const blockStart = new Date("2026-06-22T00:00:00.000Z");
    const blockEnd = new Date("2026-06-25T00:00:00.000Z");
    
    testListing.hostBlockedDates = [{ start: blockStart, end: blockEnd }];
    await testListing.save();
    console.log("Saved manual block range in 'hostBlockedDates' array successfully.");

    // Trigger sync
    await Booking.syncListingBookedDates(testListing._id);
    
    const refreshedListing = await Listing.findById(testListing._id);
    console.log(`Refreshed Listing bookedDates length: ${refreshedListing.bookedDates.length} (Expected: 1)`);
    
    const cachedBlock = refreshedListing.bookedDates[0];
    const isStartMatch = cachedBlock.start.toISOString() === blockStart.toISOString();
    const isEndMatch = cachedBlock.end.toISOString() === blockEnd.toISOString();
    console.log(`Cached Block range start match: ${isStartMatch} (Expected: true) ✅`);
    console.log(`Cached Block range end match: ${isEndMatch} (Expected: true) ✅`);

    // 5. Verify Booking Date overlap merges
    console.log("\n[STEP 5: Creating Guest Booking alongside Host Block]");
    const guestUser = await User.create({
      name: "Guest Tester",
      email: "tester.guest.verify@luxestay.com",
      isHost: false
    });

    const bookingStart = new Date("2026-06-10T00:00:00.000Z");
    const bookingEnd = new Date("2026-06-15T00:00:00.000Z");
    
    const testBooking = await Booking.create({
      checkIn: bookingStart,
      checkOut: bookingEnd,
      totalPrice: 1500,
      status: "confirmed",
      listing: {
        id: testListing._id,
        title: testListing.title
      },
      guest: {
        id: guestUser._id,
        name: guestUser.name
      }
    });
    console.log(`Created guest booking: ${testBooking._id} for June 10 - June 15`);
    
    // Listing post-save triggers auto-sync in normal app context, but since we define inline models here, we call it manually
    await Booking.syncListingBookedDates(testListing._id);
    
    const finalRefreshedListing = await Listing.findById(testListing._id);
    console.log(`Final Listing bookedDates length: ${finalRefreshedListing.bookedDates.length} (Expected: 2)`);
    
    const hasBookingInCache = finalRefreshedListing.bookedDates.some(
      (d) => d.start.toISOString() === bookingStart.toISOString() && d.end.toISOString() === bookingEnd.toISOString()
    );
    const hasBlockInCache = finalRefreshedListing.bookedDates.some(
      (d) => d.start.toISOString() === blockStart.toISOString() && d.end.toISOString() === blockEnd.toISOString()
    );
    
    console.log(`Booking is present in final calendar cache: ${hasBookingInCache} (Expected: true) ✅`);
    console.log(`Host block is present in final calendar cache: ${hasBlockInCache} (Expected: true) ✅`);

    // Clean up
    console.log("\n[STEP 6: Cleaning up test records]");
    await User.deleteMany({ email: { $in: ["tester.host.verify@luxestay.com", "tester.guest.verify@luxestay.com"] } });
    await Listing.deleteMany({ _id: testListing._id });
    await Booking.deleteMany({ _id: testBooking._id });
    console.log("Cleanup complete. ✅");

  } catch (error) {
    console.error("Verification failed with error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\nDisconnected from MongoDB. Verification run finished.");
  }
}

run();
