const mongoose = require("mongoose");

const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

const BookingSchema = new mongoose.Schema({}, { strict: false, collection: "bookings" });
const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);

async function inspect() {
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB!");

    const allBookings = await Booking.find({}).lean();
    console.log(`Found ${allBookings.length} total bookings in database:`);
    allBookings.forEach((b, idx) => {
      console.log(`\n[Booking ${idx + 1}]`);
      console.log(`ID: ${b._id}`);
      console.log(`Listing: ${b.listing?.title} (${b.listing?.id})`);
      console.log(`Guest: ${b.guest?.name} (${b.guest?.id})`);
      console.log(`Dates: ${b.checkIn?.toISOString().split("T")[0]} to ${b.checkOut?.toISOString().split("T")[0]}`);
      console.log(`Total Price: $${b.totalPrice}`);
      console.log(`Status: '${b.status}'`);
    });

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

inspect();
