const express = require("express");
const mongoose = require("mongoose");
const Listing = require("../models/Listing");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

// GET /api/favorites — my favorite listings (protected)
router.get("/", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "favorites",
      populate: { path: "owner", select: "name email" },
    });
    // A favorited listing may have been deleted — drop empty entries.
    const listings = user.favorites.filter(Boolean);
    res.json({ count: listings.length, listings });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching favorites" });
  }
});

// POST /api/favorites/:listingId — toggle favorite on/off (protected)
router.post("/:listingId", protect, async (req, res) => {
  try {
    const { listingId } = req.params;
    if (!mongoose.isValidObjectId(listingId)) {
      return res.status(404).json({ message: "Listing not found" });
    }
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: "Listing not found" });

    const user = await User.findById(req.user._id);
    const alreadyFavorite = user.favorites.some((id) => id.toString() === listingId);

    if (alreadyFavorite) {
      user.favorites = user.favorites.filter((id) => id.toString() !== listingId);
    } else {
      user.favorites.push(listingId);
    }
    await user.save();

    res.json({
      message: alreadyFavorite ? "Removed from favorites" : "Added to favorites",
      isFavorite: !alreadyFavorite,
      favorites: user.favorites,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while updating favorites" });
  }
});

module.exports = router;
