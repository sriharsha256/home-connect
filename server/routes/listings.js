const express = require("express");
const mongoose = require("mongoose");
const Listing = require("../models/Listing");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Fields a client is allowed to set on a listing.
const EDITABLE_FIELDS = [
  "title", "description", "address", "city", "price", "type",
  "bedrooms", "bathrooms", "area", "imageUrls",
];

function pickListingFields(body) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  // Numbers may arrive as strings from forms — store them as numbers.
  for (const field of ["price", "bedrooms", "bathrooms", "area"]) {
    if (data[field] !== undefined) data[field] = Number(data[field]);
  }
  if (data.imageUrls !== undefined) {
    data.imageUrls = Array.isArray(data.imageUrls)
      ? data.imageUrls.map((url) => String(url).trim()).filter(Boolean)
      : [];
  }
  return data;
}

function validateListing(data, { partial = false } = {}) {
  const required = ["title", "description", "address", "city", "price", "type", "bedrooms", "bathrooms", "area"];
  if (!partial) {
    for (const field of required) {
      if (data[field] === undefined || data[field] === "") return `${field} is required`;
    }
  }
  if (data.type !== undefined && !["rent", "sale"].includes(data.type)) {
    return "type must be either 'rent' or 'sale'";
  }
  for (const field of ["price", "bedrooms", "bathrooms", "area"]) {
    if (data[field] !== undefined && (Number.isNaN(data[field]) || data[field] < 0)) {
      return `${field} must be a number of 0 or more`;
    }
  }
  return null;
}

// GET /api/listings — browse listings with search, filters and sorting.
// Query params: search, city, type (rent|sale), minPrice, maxPrice,
//               bedrooms (minimum), sort (newest|oldest|price_asc|price_desc)
router.get("/", async (req, res) => {
  try {
    const { search, city, type, minPrice, maxPrice, bedrooms, sort } = req.query;
    const filter = {};

    if (search) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { description: regex }, { city: regex }, { address: regex }];
    }
    if (city) filter.city = new RegExp(`^${city.trim()}$`, "i");
    if (type && ["rent", "sale"].includes(type)) filter.type = type;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (bedrooms) filter.bedrooms = { $gte: Number(bedrooms) };

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
    };

    const listings = await Listing.find(filter)
      .populate("owner", "name email")
      .sort(sortOptions[sort] || sortOptions.newest);

    res.json({ count: listings.length, listings });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching listings" });
  }
});

// GET /api/listings/my — listings created by the logged-in user (protected)
// NOTE: this must be declared before GET /:id, otherwise "my" is read as an id.
router.get("/my", protect, async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ count: listings.length, listings });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching your listings" });
  }
});

// GET /api/listings/:id — one listing with its owner's name/email
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Listing not found" });
    }
    const listing = await Listing.findById(req.params.id).populate("owner", "name email");
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json({ listing });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching the listing" });
  }
});

// POST /api/listings — create a listing (protected)
router.post("/", protect, async (req, res) => {
  try {
    const data = pickListingFields(req.body);
    const error = validateListing(data);
    if (error) return res.status(400).json({ message: error });

    const listing = await Listing.create({ ...data, owner: req.user._id });
    res.status(201).json({ listing });
  } catch (error) {
    res.status(500).json({ message: "Server error while creating the listing" });
  }
});

// PUT /api/listings/:id — update your own listing (protected, owner only)
router.put("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Listing not found" });
    }
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (listing.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only edit your own listings" });
    }

    const data = pickListingFields(req.body);
    const error = validateListing(data, { partial: true });
    if (error) return res.status(400).json({ message: error });

    Object.assign(listing, data);
    await listing.save();
    res.json({ listing });
  } catch (error) {
    res.status(500).json({ message: "Server error while updating the listing" });
  }
});

// DELETE /api/listings/:id — delete your own listing (protected, owner only)
router.delete("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Listing not found" });
    }
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (listing.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only delete your own listings" });
    }

    await listing.deleteOne();
    res.json({ message: "Listing deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error while deleting the listing" });
  }
});

module.exports = router;
