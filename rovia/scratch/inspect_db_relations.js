const mongoose = require("mongoose");

const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

const User = mongoose.models.User || mongoose.model("User", new mongoose.Schema({}, { strict: false, collection: "users" }));
const Listing = mongoose.models.Listing || mongoose.model("Listing", new mongoose.Schema({}, { strict: false, collection: "listings" }));
const Booking = mongoose.models.Booking || mongoose.model("Booking", new mongoose.Schema({}, { strict: false, collection: "bookings" }));

async function inspect() {
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB!");

    const users = await User.find({}).lean();
    console.log(`\n=== Users in DB (${users.length}) ===`);
    users.forEach(u => {
      console.log(`- ID: ${u._id} | Name: ${u.name} | Email: ${u.email} | isHost: ${u.isHost}`);
    });

    const listings = await Listing.find({}).lean();
    console.log(`\n=== Listings in DB (${listings.length}) ===`);
    listings.forEach((l, idx) => {
      if (idx < 3) {
        console.log(`- Title: ${l.title} | Host ID: ${l.host?.id} | Host Name: ${l.host?.name}`);
      }
    });
    if (listings.length > 3) console.log(`... and ${listings.length - 3} more listings`);

    const bookings = await Booking.find({}).lean();
    console.log(`\n=== Bookings in DB (${bookings.length}) ===`);
    bookings.forEach(b => {
      console.log(`- Listing: ${b.listing?.title} (${b.listing?.id}) | Guest: ${b.guest?.name} (${b.guest?.id}) | Status: ${b.status} | Price: $${b.totalPrice}`);
    });

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

inspect();
