const express = require("express");
const mongoose = require("mongoose");
const Listing = require("../models/Listing");
const Inquiry = require("../models/Inquiry");
const { protect } = require("../middleware/auth");

const router = express.Router();

// POST /api/inquiries/:listingId — send an inquiry to the listing owner (protected)
router.post("/:listingId", protect, async (req, res) => {
  try {
    const { listingId } = req.params;
    const { name, email, phone, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email and message are required" });
    }
    if (!mongoose.isValidObjectId(listingId)) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (listing.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot send an inquiry on your own listing" });
    }

    const inquiry = await Inquiry.create({
      listing: listing._id,
      sender: req.user._id,
      owner: listing.owner,
      name,
      email,
      phone: phone || "",
      message,
    });

    res.status(201).json({ message: "Inquiry sent to the owner", inquiry });
  } catch (error) {
    res.status(500).json({ message: "Server error while sending the inquiry" });
  }
});

// GET /api/inquiries/received — inquiries sent to me for my listings (protected)
router.get("/received", protect, async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ owner: req.user._id })
      .populate("listing", "title city price type")
      .populate("sender", "name email")
      .sort({ createdAt: -1 });
    res.json({ count: inquiries.length, inquiries });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching inquiries" });
  }
});

// GET /api/inquiries/sent — inquiries I have sent (protected)
router.get("/sent", protect, async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ sender: req.user._id })
      .populate("listing", "title city price type")
      .sort({ createdAt: -1 });
    res.json({ count: inquiries.length, inquiries });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching inquiries" });
  }
});

module.exports = router;
