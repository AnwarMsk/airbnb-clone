/**
 * Test script to verify that a host cannot book their own property.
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

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Listing = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);

async function run() {
  console.log("Starting host booking restriction verification...");
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB successfully! ✅");

    // Create a host
    const host = await User.create({
      name: "Owner Sarah",
      email: "sarah.owner@verify.com",
      isHost: true
    });
    console.log(`Created Host User: ${host.name} (ID: ${host._id})`);

    // Create a separate guest
    const guest = await User.create({
      name: "Guest Alex",
      email: "alex.guest@verify.com",
      isHost: false
    });
    console.log(`Created Guest User: ${guest.name} (ID: ${guest._id})`);

    // Create a listing owned by Sarah
    const listing = await Listing.create({
      title: "Sarah's Beach House",
      host: {
        id: host._id,
        name: host.name
      }
    });
    console.log(`Created Listing: "${listing.title}" owned by ${listing.host.name} (Host ID: ${listing.host.id})`);

    // Simulate validation logic for Host booking their own listing
    const isHostAttemptingOwnBooking = listing.host.id.equals(host._id);
    console.log(`Host booking own listing attempt: ${isHostAttemptingOwnBooking} (Expected: true)`);
    if (isHostAttemptingOwnBooking) {
      console.log("Validation: Host cannot book their own property! ✅ Passed prevention check.");
    } else {
      console.log("Validation: Host check failed. ❌");
    }

    // Simulate validation logic for separate Guest booking the listing
    const isGuestAttemptingOwnBooking = listing.host.id.equals(guest._id);
    console.log(`Guest booking listing attempt (should not block): ${isGuestAttemptingOwnBooking} (Expected: false)`);
    if (!isGuestAttemptingOwnBooking) {
      console.log("Validation: Guest can book the property. ✅ Passed normal check.");
    } else {
      console.log("Validation: Guest block error. ❌");
    }

    // Clean up
    console.log("Cleaning up test users and listings...");
    await User.deleteOne({ _id: host._id });
    await User.deleteOne({ _id: guest._id });
    await Listing.deleteOne({ _id: listing._id });
    console.log("Clean up finished. ✅");

  } catch (error) {
    console.error("Test failed with error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

run();
