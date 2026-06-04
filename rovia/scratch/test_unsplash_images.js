const mongoose = require("mongoose");
const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

const ListingSchema = new mongoose.Schema({}, { strict: false, collection: "listings" });
const Listing = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);

async function testImages() {
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB!");

    const listings = await Listing.find({}).select("title imageUrls").lean();
    console.log(`Testing ${listings.length} listings (total of ${listings.length * 5} images)...`);

    const failures = [];

    for (const listing of listings) {
      console.log(`\nTesting: "${listing.title}"`);
      for (let i = 0; i < listing.imageUrls.length; i++) {
        const url = listing.imageUrls[i];
        try {
          const res = await fetch(url, { method: "HEAD" });
          if (!res.ok) {
            console.log(`  ❌ Image ${i} [${res.status}]: ${url}`);
            failures.push({
              listing: listing.title,
              index: i,
              url,
              status: res.status
            });
          } else {
            console.log(`  ✅ Image ${i}: OK`);
          }
        } catch (err) {
          console.log(`  ❌ Image ${i} Error: ${err.message} (${url})`);
          failures.push({
            listing: listing.title,
            index: i,
            url,
            error: err.message
          });
        }
      }
    }

    console.log("\n====================================");
    console.log(`Test completed. Found ${failures.length} failing URLs:`);
    console.log(JSON.stringify(failures, null, 2));

  } catch (err) {
    console.error("Test execution error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

testImages();
