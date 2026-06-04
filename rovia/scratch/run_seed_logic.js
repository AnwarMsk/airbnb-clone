const mongoose = require("mongoose");
const bcryptjs = require("bcryptjs");

const mongodbUri = "mongodb://admin:supersecretpassword@localhost:27017/airbnb_clone?authSource=admin";

// Inline models definition for standalone script
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  avatarUrl: { type: String, default: "/default-avatar.svg" },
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
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true }
  },
  capacity: {
    guests: { type: Number, required: true },
    bedrooms: { type: Number, required: true },
    beds: { type: Number, required: true },
    baths: { type: Number, required: true }
  },
  price: { type: Number, required: true },
  imageUrls: [{ type: String }],
  amenities: [{ type: String }],
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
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
    title: { type: String, required: true },
    city: { type: String },
    thumbnailUrl: { type: String }
  },
  guest: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true }
  }
}, { timestamps: true });

const ReviewSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
  rating: { type: Number, required: true },
  comment: { type: String, required: true },
  listing: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    title: { type: String, required: true }
  },
  author: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    avatarUrl: { type: String }
  },
  hostReply: {
    comment: { type: String },
    createdAt: { type: Date }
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
  const hostBlocked = listing?.hostBlockedDates || [];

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
const Review = mongoose.models.Review || mongoose.model("Review", ReviewSchema);

async function seed() {
  try {
    await mongoose.connect(mongodbUri);
    console.log("Connected to MongoDB!");

    // Clear existing data
    await User.deleteMany({});
    await Listing.deleteMany({});
    await Booking.deleteMany({});
    await Review.deleteMany({});
    console.log("Cleared database tables successfully.");

    const hashedPassword = bcryptjs.hashSync("password123", 10);

    // 1. CREATE 15 HOSTS
    const hostNames = [
      "Sarah", "John", "Maria", "David", "Elena", 
      "Robert", "Anna", "Michael", "Emma", "James", 
      "Olivia", "William", "Sophia", "Joseph", "Isabella"
    ];

    const hosts = [];
    for (let i = 0; i < hostNames.length; i++) {
      const name = hostNames[i];
      const isSuper = i % 3 === 0; // Every 3rd host is a superhost
      const response = 90 + (i % 11); // response rate 90-100%
      const host = await User.create({
        name,
        email: `${name.toLowerCase()}.host@luxestay.com`,
        password: hashedPassword,
        avatarUrl: "/default-avatar.svg",
        isHost: true,
        hostProfile: {
          superhost: isSuper,
          responseRate: response,
          bio: `Hi! I am ${name}, a welcoming LuxeStay host. I love meeting travelers and sharing my beautifully curated spaces.`
        }
      });
      hosts.push(host);
    }
    console.log(`Seeded ${hosts.length} hosts.`);

    // 2. CREATE 40 GUESTS
    const guestNames = [
      "Alex", "Emily", "Liam", "Chloe", "Sofia", 
      "Noah", "Mia", "Ethan", "Ava", "Lucas", 
      "Bella", "Mason", "Ella", "Logan", "Lily", 
      "Oliver", "Grace", "Jack", "Zoe", "Aiden", 
      "Harper", "Jacob", "Benjamin", "Daniel", "Samuel", 
      "Matthew", "Jackson", "Sebastian", "Owen", "Carter", 
      "Wyatt", "Jayden", "Johnny", "Luke", "Dylan", 
      "Gabriel", "Anthony", "Isaac", "Grayson", "Chris"
    ];

    const guests = [];
    for (let i = 0; i < guestNames.length; i++) {
      const name = guestNames[i];
      const guest = await User.create({
        name,
        email: `${name.toLowerCase()}.guest@luxestay.com`,
        password: hashedPassword,
        avatarUrl: "/default-avatar.svg",
        isHost: false
      });
      guests.push(guest);
    }
    console.log(`Seeded ${guests.length} guests.`);

    // Interior images pool for gallery uniqueness (exactly 100 unique photos)
    const interiorImages = [
      "photo-1615874959474-d609969a20ed", "photo-1560184897-502a475f7a0d", "photo-1591088398332-8a7791972843", "photo-1554009975-d74653b879f1",
      "photo-1587654780291-39c9404d746b", "photo-1513519245088-0e12902e5a38", "photo-1590490360182-c33d57733427", "photo-1566665797739-1674de7a421a",
      "photo-1596394516093-501ba68a0ba6", "photo-1568605114967-8130f3a36994", "photo-1570129477492-45c003edd2be", "photo-1554995207-c18c203602cb",
      "photo-1513584684374-8bab748fbf90", "photo-1600585154340-be6161a56a0c", "photo-1600596542815-ffad4c1539a9", "photo-1600607687939-ce8a6c25118c",
      "photo-1600210492486-724fe5c67fb0", "photo-1600573472591-ee6b68d14c68", "photo-1520250497591-112f2f40a3f4", "photo-1504280390367-361c6d9f38f4",
      "photo-1566073771259-6a8506099945", "photo-1582719508461-905c673771fd", "photo-1576013551627-0cc20b96c2a7", "photo-1564013799919-ab600027ffc6",
      "photo-1584622650111-993a426fbf0a", "photo-1500076656116-558758c991c1", "photo-1464822759023-fed622ff2c3b", "photo-1513694203232-719a280e022f",
      "photo-1473448912268-2022ce9509d8", "photo-1551882547-ff40c63fe5fa", "photo-1482862549707-f63cb32c5fd9", "photo-1544644181-1484b3fdfc62",
      "photo-1567899378494-47b22a2ae96a", "photo-1454496522488-7a8e488e8606", "photo-1559136555-9303baea8ebd", "photo-1512918728675-ed5a9ecdebfd",
      "photo-1522708323590-d24dbb6b0267", "photo-1505693416388-ac5ce068fe85", "photo-1585412727339-54e4bae3bbf9", "photo-1616594039964-ae9021a400a0",
      "photo-1616486338812-3dadae4b4ace", "photo-1616046229478-9901c5536a45", "photo-1618219908412-a29a1bb7b86e", "photo-1586023492125-27b2c045efd7",
      "photo-1505691938895-1758d7feb511", "photo-1583847268964-b28dc8f51f92", "photo-1540518614846-7eded433c457", "photo-1560448204-e02f11c3d0e2",
      "photo-1552321554-5fefe8c9ef14", "photo-1595428774223-ef52624120d2", "photo-1594897030264-ab7d87efc473", "photo-1600607687920-4e2a09cf159d",
      "photo-1600566753376-12c8ab7fb75b", "photo-1600566752355-35792bedcfea", "photo-1600121848594-d8644e57abab", "photo-1600210491892-03d54c0aaf87",
      "photo-1600566753190-17f0baa2a6c3", "photo-1600585154526-990dced4db0d", "photo-1600607687644-c7171b42498f", "photo-1600607688066-890987f18a86",
      "photo-1603006905003-be475563bc59", "photo-1615529182904-14819c35db37", "photo-1615876234886-fd9a39fda97f", "photo-1616486029423-aaa4789e8c9a",
      "photo-1617098900591-3f90928e8c54", "photo-1618219944342-824e40a13285", "photo-1618221195710-dd6b41faaea6", "photo-1618221381711-42ca8ab6e908",
      "photo-1631679706909-1844bbd07221", "photo-1631049307264-da0ec9d70304", "photo-1616486788371-62d930495c44", "photo-1600585154363-67eb9e2e2099",
      "photo-1582719478250-c89cae4dc85b", "photo-1598928636135-d146006ff4be", "photo-1484154218962-a197022b5858", "photo-1524758631624-e2822e304c36",
      "photo-1507089947368-19c1da9775ae", "photo-1538688525198-9b88f6f53126", "photo-1560185007-c5ca9d2c014d", "photo-1556912172-45b7abe8b7e1",
      "photo-1556911220-e15b29be8c8f", "photo-1556912173-3bb406ef7e77", "photo-1556909114-f6e7ad7d3136", "photo-1556912172-45b7abe8b7e1",
      "photo-1493809842364-78817add7ffb", "photo-1494526585095-c41746248156", "photo-1499955085172-a104c9463ece", "photo-1486406146926-c627a92ad1ab",
      "photo-1430285561322-7808604715df", "photo-1464890100898-a385f744067f", "photo-1416339306562-f3d12fefd36f", "photo-1512915922686-57c11dde9b6b",
      "photo-1592595896551-12b371d546d5", "photo-1593696140826-c58b021acf8b", "photo-1595526114035-0d45ed16cfbf", "photo-1595928642581-f50f4f3453a5",
      "photo-1597072689227-8882273e8f6a", "photo-1531971589569-0d9370cbe1e5", "photo-1522771739844-6a9f6d5f14af", "photo-1472224371017-08207f84aaae",
      "photo-1499793983690-e29da59ef1c2"
    ];

    const destinations = [
      { title: "Malibu Coastal Masterpiece", city: "Malibu", country: "United States", category: "Beachfront", price: 450, photoId: "photo-1512917774080-9991f1c4c750", desc: "Modern architectural masterpiece directly on the beach with dramatic floor-to-ceiling glass walls, an infinity pool, and professional chef's kitchen." },
      { title: "Maui Oceanfront Oasis", city: "Maui", country: "United States", category: "Beachfront", price: 620, photoId: "photo-1507525428034-b723cf961d3e", desc: "A private Hawaiian getaway with beautiful ocean views, private beach access, and custom volcanic-stone structures." },
      { title: "Classic Santorini Cave Villa", city: "Santorini", country: "Greece", category: "Trending", price: 850, photoId: "photo-1570077188670-e3a8d69ac5ff", desc: "Traditional Cycladic cave villa built directly into the cliffs with private hot tub overlooking Santorini's famous caldera sunset." },
      { title: "Ibiza Sunset Party Mansion", city: "Ibiza", country: "Spain", category: "Trending", price: 700, photoId: "photo-1540555700478-4be289fbecef", desc: "Modern architectural villa with large open sun decks, premium outdoor sound systems, and panoramic sunset sea views." },
      { title: "Tulum Jungle Eco Lodge", city: "Tulum", country: "Mexico", category: "Cabins", price: 350, photoId: "photo-1504609773096-104ff2c73ba4", desc: "Bamboo cabin nestled deep in the tropical Yucatan forest, offering natural solar power, outdoor baths, and beach proximity." },
      { title: "Reykjavik Glass Igloo Cabin", city: "Reykjavik", country: "Iceland", category: "Cabins", price: 290, photoId: "photo-1518156677180-95a2893f3e9f", desc: "Sleep under the dancing Northern Lights in this cozy glass-roofed eco-cabin with an outdoor geothermal hot tub." },
      { title: "Sydney Bondi Shore Mansion", city: "Sydney", country: "Australia", category: "Mansions", price: 550, photoId: "photo-1613977257363-707ba9348227", desc: "Spacious luxury multi-level house overlooking the sands of Bondi Beach, featuring open gardens and double garage." },
      { title: "Bali Ubud Forest Villa", city: "Bali", country: "Indonesia", category: "Amazing Pools", price: 280, photoId: "photo-1537996194471-e657df975ab4", desc: "Tropical private wooden villa with a volcanic stone infinity swimming pool looking directly into Ubud's jungle valleys." },
      { title: "Miami Downtown Skyline Penthouse", city: "Miami", country: "United States", category: "Amazing Pools", price: 400, photoId: "photo-1502672260266-1c1ef2d93688", desc: "Resort-style luxury high-rise condo in downtown Brickell with rooftop infinity pool access and panoramic ocean skies." },
      { title: "Kyoto Machiya Centenary Villa", city: "Kyoto", country: "Japan", category: "Trending", price: 320, photoId: "photo-1493976040374-85c8e12f0c0e", desc: "100-year-old traditional townhouse in the heart of Gion, featuring classic tatami rooms, paper screens, and zen gardens." },
      { title: "Paris Rooftop Parisian Penthouse", city: "Paris", country: "France", category: "Trending", price: 480, photoId: "photo-1499856871958-5b9627545d1a", desc: "Charming top-floor apartment in Le Marais with private balcony views directly facing the Eiffel Tower." },
      { title: "Rome Heritage Coliseum Flat", city: "Rome", country: "Italy", category: "Trending", price: 210, photoId: "photo-1552832230-c0197dd311b5", desc: "Elegant heritage flat with high ceilings and local artwork, located steps away from the historic Colosseum." },
      { title: "Cape Town Mountain Cottage", city: "Cape Town", country: "South Africa", category: "Countryside", price: 180, photoId: "photo-1580587771525-78b9dba3b914", desc: "Stunning cozy cottage nestled against the slopes of Table Mountain, featuring a log fireplace and garden views." },
      { title: "Rio Copacabana Panoramic Flat", city: "Rio de Janeiro", country: "Brazil", category: "Beachfront", price: 150, photoId: "photo-1483729558449-99ef09a8c325", desc: "Modern flat steps away from the Copacabana sands, featuring beach chairs, high speed Wi-Fi, and ocean decks." },
      { title: "Tokyo Shibuya Neon Loft Studio", city: "Tokyo", country: "Japan", category: "Trending", price: 240, photoId: "photo-1503899036084-c55cdd92da26", desc: "Futuristic smart-loft in the center of Tokyo's neon streets, featuring modular furniture and panoramic windows." },
      { title: "Vancouver Pine Log Cabin", city: "Vancouver", country: "Canada", category: "Countryside", price: 380, photoId: "photo-1510798831971-661eb04b3739", desc: "Log cabin surrounded by towering pines and mountain views, featuring an outdoor wood fire pit and river trail access." },
      { title: "French Alps Ski-In Chalet", city: "Alps", country: "France", category: "Skiing", price: 650, photoId: "photo-1548777123-e216912df7d8", desc: "Ski-in/ski-out lodge with a warm stone fireplace, private ski lockers, and beautiful views of the snow-covered valley." },
      { title: "Costa Rica Jungle Surf Shack", city: "Guanacaste", country: "Costa Rica", category: "Beachfront", price: 120, photoId: "photo-1519046904884-53103b34b206", desc: "Cozy tropical eco-hut steps from world-class surf breaks, featuring outdoor hammocks and surf storage." },
      { title: "Swiss Alps Matterhorn Chalet", city: "Zermatt", country: "Switzerland", category: "Skiing", price: 950, photoId: "photo-1502784444187-359ac186c5bb", desc: "Premium mountain chalet with direct unobstructed views of the iconic Matterhorn, featuring saunas and heated ski gear racks." },
      { title: "Phuket Tropical Pool Villa", city: "Phuket", country: "Thailand", category: "Amazing Pools", price: 270, photoId: "photo-1582268611958-ebfd161ef9cf", desc: "Modern private villa with swim-up bar, outdoor rain shower, and lush tropical gardens." },
      { title: "Barcelona Gothic Quarter Flat", city: "Barcelona", country: "Spain", category: "Trending", price: 190, photoId: "photo-1523531294919-4bcd7c65e216", desc: "Chic apartment inside a historic 18th-century building with exposed brick walls, juliet balconies, and local Catalan design." },
      { title: "Cairo Giza Pyramid-View Suite", city: "Giza", country: "Egypt", category: "Trending", price: 160, photoId: "photo-1539650116574-8efeb43e2750", desc: "Stunning flat with direct balcony views of the Great Pyramids of Giza. Features ancient-style decor and local teas." },
      { title: "Queenstown Lake Wakatipu Lodge", city: "Queenstown", country: "New Zealand", category: "Countryside", price: 390, photoId: "photo-1470770841072-f978cf4d019e", desc: "Beautiful lakeside cottage overlooking Lake Wakatipu, perfect for adventure seekers looking for outdoor hikes." },
      { title: "Lisbon Alfama Sunny Townhouse", city: "Lisbon", country: "Portugal", category: "Trending", price: 140, photoId: "photo-1528127269322-539801943592", desc: "Charming home in Alfama with terracotta tile roof views, sun terraces, and traditional Portuguese design." },
      { title: "London Tower Bridge Thames Flat", city: "London", country: "United Kingdom", category: "Trending", price: 510, photoId: "photo-1513635269975-59663e0ac1ad", desc: "Modern luxury apartment with sweeping glass views of the Thames River, Tower Bridge, and City skyline." }
    ];

    const listings = [];
    for (let i = 0; i < destinations.length; i++) {
      const dest = destinations[i];
      const host = hosts[i % hosts.length]; // Cycle hosts (15 hosts)

      // Create unique main image
      const mainImage = `https://images.unsplash.com/${dest.photoId}?auto=format&fit=crop&w=1200&q=80`;

      // Slice unique 4 interior photos for this property
      const gallery = [];
      const startIndex = i * 4;
      for (let j = 0; j < 4; j++) {
        const interiorId = interiorImages[startIndex + j];
        gallery.push(`https://images.unsplash.com/${interiorId}?auto=format&fit=crop&w=1200&q=80`);
      }
      
      const listing = await Listing.create({
        title: dest.title,
        description: dest.desc,
        category: dest.category,
        location: {
          address: `${100 + i} Destination Road`,
          city: dest.city,
          state: "Region",
          country: dest.country
        },
        capacity: {
          guests: 2 + (i % 5) * 2, // 2, 4, 6, 8, 10
          bedrooms: 1 + (i % 4),   // 1, 2, 3, 4
          beds: 1 + (i % 4) * 2,   // 1, 3, 5, 7
          baths: 1 + (i % 3)       // 1, 2, 3
        },
        price: dest.price,
        imageUrls: [mainImage, ...gallery],
        amenities: ["Wi-Fi", "Air conditioning", "Kitchen", "Essentials", "Coffee maker", "Hanger", "Hair dryer"],
        host: {
          id: host._id,
          name: host.name,
          avatarUrl: host.avatarUrl
        }
      });
      listings.push(listing);
    }
    console.log(`Seeded ${listings.length} listings.`);

    // 4. CREATE PAST, CONFIRMED BOOKINGS AND GUEST REVIEWS ON EACH PROPERTY
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const mockReviewComments = [
      "We had an absolutely wonderful time! The location was perfect, the place was spotless, and the host was very responsive.",
      "Beautiful space and incredibly relaxing. Checking in was super easy. Definitely coming back next year!",
      "A true gem. Beautiful views, comfortable beds, and all the amenities you could ever ask for. Highly recommended!",
      "Fantastic stay! The property is gorgeous and looks exactly like the photos. The host went above and beyond for us.",
      "Outstanding hospitality. The layout is beautiful and cozy. Close to everything but still quiet and peaceful."
    ];

    const hostReplyComments = [
      "Thank you so much! It was a pleasure hosting you, and we would love to welcome you back anytime.",
      "We are thrilled you enjoyed the space and the amenities. Safe travels on your next adventure!",
      "Thank you for the kind words! We strive to make our guests feel at home. Hope to see you again soon."
    ];

    let bookingsCount = 0;
    let reviewsCount = 0;

    for (let i = 0; i < listings.length; i++) {
      const listing = listings[i];
      
      // Guest A: past booking (allows review)
      const guestAIndex = (i * 3) % guests.length;
      const guestA = guests[guestAIndex];

      const checkInPast = new Date(currentYear, currentMonth - 1, 5 + (i % 15));
      const checkOutPast = new Date(currentYear, currentMonth - 1, 10 + (i % 15));

      const bookingPast = await Booking.create({
        checkIn: checkInPast,
        checkOut: checkOutPast,
        totalPrice: listing.price * 5,
        status: "confirmed",
        listing: {
          id: listing._id,
          title: listing.title,
          city: listing.location.city,
          thumbnailUrl: listing.imageUrls[0]
        },
        guest: {
          id: guestA._id,
          name: guestA.name
        }
      });
      bookingsCount++;

      // Review from Guest A
      const rating = 4 + (i % 2) * 1 - (i % 3) * 0.2; // Ratings: 4, 4.8, 5, etc.
      const comment = mockReviewComments[i % mockReviewComments.length];
      const hasReply = i % 3 === 0; // 33% of reviews get host replies
      
      const reviewData = {
        bookingId: bookingPast._id,
        rating: parseFloat(rating.toFixed(1)),
        comment,
        listing: {
          id: listing._id,
          title: listing.title
        },
        author: {
          id: guestA._id,
          name: guestA.name,
          avatarUrl: guestA.avatarUrl
        }
      };

      if (hasReply) {
        reviewData.hostReply = {
          comment: hostReplyComments[i % hostReplyComments.length],
          createdAt: new Date(checkOutPast.getTime() + 2 * 24 * 60 * 60 * 1000)
        };
      }

      await Review.create(reviewData);
      reviewsCount++;

      // Guest B: upcoming confirmed booking (33% of listings)
      if (i % 3 === 0) {
        const guestBIndex = (i * 3 + 1) % guests.length;
        const guestB = guests[guestBIndex];
        const checkInUpcoming = new Date(currentYear, currentMonth, 15 + (i % 10));
        const checkOutUpcoming = new Date(currentYear, currentMonth, 20 + (i % 10));

        await Booking.create({
          checkIn: checkInUpcoming,
          checkOut: checkOutUpcoming,
          totalPrice: listing.price * 5,
          status: "confirmed",
          listing: {
            id: listing._id,
            title: listing.title,
            city: listing.location.city,
            thumbnailUrl: listing.imageUrls[0]
          },
          guest: {
            id: guestB._id,
            name: guestB.name
          }
        });
        bookingsCount++;
      }

      // Guest C: pending approval booking (33% of listings)
      if (i % 3 === 1) {
        const guestCIndex = (i * 3 + 2) % guests.length;
        const guestC = guests[guestCIndex];
        const checkInPending = new Date(currentYear, currentMonth + 1, 5 + (i % 10));
        const checkOutPending = new Date(currentYear, currentMonth + 1, 10 + (i % 10));

        await Booking.create({
          checkIn: checkInPending,
          checkOut: checkOutPending,
          totalPrice: listing.price * 5,
          status: "pending",
          listing: {
            id: listing._id,
            title: listing.title,
            city: listing.location.city,
            thumbnailUrl: listing.imageUrls[0]
          },
          guest: {
            id: guestC._id,
            name: guestC.name
          }
        });
        bookingsCount++;
      }
    }

    console.log(`Seeded ${bookingsCount} bookings and ${reviewsCount} reviews.`);

    // 5. REBUILD Listing Average Rating and Reviews Count Cache
    for (const listing of listings) {
      const listingReviews = await Review.find({ "listing.id": listing._id }).select("rating").lean();
      const count = listingReviews.length;
      const avg = count > 0 ? listingReviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;
      await Listing.findByIdAndUpdate(listing._id, {
        reviewCount: count,
        averageRating: parseFloat(avg.toFixed(2))
      });
    }

    // 6. SYNCHRONIZE LISTINGS AVAILABILITY CALENDAR CACHE
    for (const listing of listings) {
      await Booking.syncListingBookedDates(listing._id);
    }
    console.log("Synchronized listings booked dates cache.");
    console.log("Done.");

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected.");
  }
}

seed();
