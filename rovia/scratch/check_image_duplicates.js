const mongoose = require("mongoose");
const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

const ListingSchema = new mongoose.Schema({}, { strict: false, collection: "listings" });
const Listing = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);

async function checkDuplicates() {
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB!");

    const listings = await Listing.find({}).select("title imageUrls").lean();
    console.log(`Checking ${listings.length} listings for duplicate images...`);
    
    const mainImages = {};
    const allImages = {};
    let mainImageDupes = 0;
    
    listings.forEach((l, idx) => {
      const main = l.imageUrls[0];
      if (mainImages[main]) {
        console.log(`Duplicate Main Image found!`);
        console.log(`  1. "${mainImages[main].title}"`);
        console.log(`  2. "${l.title}"`);
        console.log(`  URL: ${main}`);
        mainImageDupes++;
      } else {
        mainImages[main] = l;
      }
    });

    console.log(`Total duplicate main images: ${mainImageDupes}`);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

checkDuplicates();
