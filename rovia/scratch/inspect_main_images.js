const mongoose = require("mongoose");
const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

const ListingSchema = new mongoose.Schema({}, { strict: false, collection: "listings" });
const Listing = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);

async function inspectMainImages() {
  try {
    await mongoose.connect(mongodbUri);
    const listings = await Listing.find({}).select("title imageUrls").lean();
    listings.forEach((l, idx) => {
      console.log(`${idx + 1}. "${l.title}" => ${l.imageUrls[0]}`);
    });
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

inspectMainImages();
