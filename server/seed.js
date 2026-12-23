require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Listing = require("./models/Listing");
const Inquiry = require("./models/Inquiry");

// Run with:  npm run seed   (from the server folder, or the project root)
// It clears existing users/listings/inquiries and inserts demo data.

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

const demoListings = [
  {
    title: "Bright 2 BHK Apartment near IT Park",
    description:
      "A well-lit 2 BHK apartment on the 5th floor with a modular kitchen, two balconies and covered parking. Walking distance to the IT park, metro station and daily-needs stores. Society has a gym, lift and 24x7 security.",
    address: "Prestige Residency, Whitefield Main Road",
    city: "Bengaluru",
    price: 28000,
    type: "rent",
    bedrooms: 2,
    bathrooms: 2,
    area: 1050,
    imageUrls: [img("1522708323590-d24dbb6b0267"), img("1502672260266-1c1ef2d93688"), img("1484154218962-a197022b5858")],
  },
  {
    title: "Spacious 3 BHK Family Home with Garden",
    description:
      "Independent 3 BHK house in a quiet residential lane with a small front garden, pooja room and a large terrace. Recently repainted, with new fittings and ample storage in every bedroom.",
    address: "14, Lake View Colony, Jubilee Hills",
    city: "Hyderabad",
    price: 14500000,
    type: "sale",
    bedrooms: 3,
    bathrooms: 3,
    area: 2100,
    imageUrls: [img("1568605114967-8130f3a36994"), img("1600585154340-be6161a56a0c"), img("1554995207-c18c203602cb")],
  },
  {
    title: "Cozy 1 BHK Studio for Working Professionals",
    description:
      "Fully furnished 1 BHK studio with a work desk, high-speed internet point and a compact kitchenette. Ideal for a single professional. Maintenance and water charges included in the rent.",
    address: "Skyline Heights, Hinjewadi Phase 2",
    city: "Pune",
    price: 15000,
    type: "rent",
    bedrooms: 1,
    bathrooms: 1,
    area: 550,
    imageUrls: [img("1502672260266-1c1ef2d93688"), img("1493809842364-78817add7ffb")],
  },
  {
    title: "Premium 4 BHK Villa with Private Pool",
    description:
      "Luxury 4 BHK villa in a gated community with a private pool, home-theatre room, servant quarter and a landscaped backyard. Clubhouse, tennis court and jogging track inside the community.",
    address: "Palm Meadows, Sector 62",
    city: "Delhi",
    price: 45000000,
    type: "sale",
    bedrooms: 4,
    bathrooms: 5,
    area: 4200,
    imageUrls: [img("1613490493576-7fde63acd811"), img("1600596542815-ffad4c1539a9"), img("1512917774080-9991f1c4c750")],
  },
  {
    title: "Sea-facing 3 BHK Apartment",
    description:
      "High-rise 3 BHK with an uninterrupted sea view from the living room and master bedroom. Italian marble flooring, two covered car parks and a residents-only clubhouse with an infinity pool.",
    address: "Ocean Crest Towers, Worli Sea Face",
    city: "Mumbai",
    price: 120000,
    type: "rent",
    bedrooms: 3,
    bathrooms: 3,
    area: 1750,
    imageUrls: [img("1545324418-cc1a3fa10c00"), img("1560448204-e02f11c3d0e2"), img("1484154218962-a197022b5858")],
  },
  {
    title: "Affordable 2 BHK Flat near College Campus",
    description:
      "Budget-friendly 2 BHK flat, perfect for students or a small family. Semi-furnished with wardrobes and fans, close to the college campus, bus stop and local market. Low monthly maintenance.",
    address: "Green Park Apartments, Adyar",
    city: "Chennai",
    price: 6200000,
    type: "sale",
    bedrooms: 2,
    bathrooms: 2,
    area: 920,
    imageUrls: [img("1460317442991-0ec209397118"), img("1522708323590-d24dbb6b0267"), img("1554995207-c18c203602cb")],
  },
];

async function seed() {
  await connectDB();

  await Promise.all([User.deleteMany({}), Listing.deleteMany({}), Inquiry.deleteMany({})]);
  console.log("Cleared existing users, listings and inquiries.");

  const demoUser = await User.create({
    name: "Demo User",
    email: "demo@example.com",
    password: await bcrypt.hash("demo1234", 10),
  });
  console.log("Demo user created: demo@example.com / demo1234");

  const listings = await Listing.insertMany(
    demoListings.map((listing) => ({ ...listing, owner: demoUser._id }))
  );
  console.log(`Inserted ${listings.length} demo listings.`);

  await mongoose.connection.close();
  console.log("Seed complete.");
}

seed().catch(async (error) => {
  console.error(`Seed failed: ${error.message}`);
  await mongoose.connection.close();
  process.exit(1);
});
