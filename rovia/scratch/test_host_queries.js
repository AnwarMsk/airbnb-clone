const mongoose = require("mongoose");

const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

// Schemas & Models setup
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  isHost: { type: Boolean, default: false }
});

const ListingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  status: { type: String, default: "active" },
  host: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true }
  }
});

const BookingSchema = new mongoose.Schema({
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  totalPrice: { type: Number, required: true },
  status: { type: String, default: "confirmed" },
  listing: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    title: { type: String, required: true }
  }
});

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Listing = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);
const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);

async function testQueries() {
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB!");

    // Fetch the host user
    const hostUser = await User.findOne({ email: "sarah.host@luxestay.com" }).lean();
    if (!hostUser) {
      console.error("Host user not found. Please run seed first.");
      return;
    }

    const hostUserIdString = hostUser._id.toString();
    console.log(`\nSimulating session for user ID: "${hostUserIdString}" (String format)`);

    // Query 1: Find Listings
    const listings = await Listing.find({ "host.id": hostUserIdString }).lean();
    console.log(`Found ${listings.length} listings using string ID query. (Expected: >= 1)`);
    listings.forEach(l => console.log(`- Listing: ${l.title} (${l._id})`));

    // Query 2: Find Bookings
    const listingIds = listings.map(l => l._id);
    const bookings = await Booking.find({ "listing.id": { $in: listingIds } }).lean();
    console.log(`Found ${bookings.length} bookings using listing ID array. (Expected: 3)`);
    bookings.forEach(b => console.log(`- Booking: $${b.totalPrice} for ${b.listing.title}`));

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

testQueries();
