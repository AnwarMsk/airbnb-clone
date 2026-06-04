const mongoose = require("mongoose");
const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

const ListingSchema = new mongoose.Schema({}, { strict: false, collection: "listings" });
const Listing = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);

async function inspect() {
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB!");

    const listings = await Listing.find({}).select("title imageUrls").lean();
    console.log(`Found ${listings.length} listings in DB.`);
    listings.forEach((l, idx) => {
      console.log(`${idx + 1}. Title: "${l.title}"`);
      console.log(`   Image URLs:`, l.imageUrls);
    });

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

inspect();
