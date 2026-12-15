import express from "express";
import multer from "multer";
import { getAuth } from "@clerk/express"; // Or your existing Clerk auth middleware
import Listing from "../models/listing.model.js";
import User from "../models/user.model.js";
import ImageKit from "imagekit";
const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});
const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

// GET single listing (needed to pre-fill EditListing & Show page)
router.get("/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate("owner");

    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    res.status(200).json(listing);
  } catch (error) {
    console.error("Error fetching listing:", error);
    res.status(500).json({ message: "Failed to fetch listing" });
  }
});

// PUT update listing (handles optional new image replacement)
router.put("/:id", upload.single("image"), async (req, res) => {
  let uploadedFileId = null;

  try {
    const { userId: clerkId } = getAuth(req);
    if (!clerkId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findOne({ clerkId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // Ensure only the owner can edit
    if (!listing.owner.equals(user._id)) {
      return res
        .status(403)
        .json({ message: "You are not authorized to edit this listing" });
    }

    const { title, description, price, country, location } = req.body;
    const oldFileId = listing.image?.fileId;

    // If a replacement image was uploaded, send it to ImageKit first
    if (req.file) {
      const uploadResponse = await imagekit.upload({
        file: req.file.buffer, // Multer memoryStorage buffer
        fileName: `${Date.now()}-${req.file.originalname}`,
        folder: "/wanderlust",
      });

      uploadedFileId = uploadResponse.fileId;
      listing.image = {
        url: uploadResponse.url,
        fileId: uploadResponse.fileId,
      };
    }

    // Update text/numeric fields
    listing.title = title;
    listing.description = description;
    listing.price = Number(price);
    listing.country = country;
    listing.location = location;

    await listing.save();

    // Delete old image from ImageKit only AFTER MongoDB save succeeds
    if (req.file && oldFileId) {
      imagekit.deleteFile(oldFileId).catch((err) => {
        console.error("Failed to delete old image from ImageKit:", err);
      });
    }

    res.status(200).json(listing);
  } catch (error) {
    // Rollback: if new image was uploaded to ImageKit but DB save failed, clean it up
    if (uploadedFileId) {
      imagekit.deleteFile(uploadedFileId).catch((err) => {
        console.error("Rollback failed for ImageKit file:", err);
      });
    }

    console.error("Error updating listing:", error);
    res
      .status(500)
      .json({ message: error.message || "Failed to update listing" });
  }
});

router.post("/", upload.single("image"), async (req, res) => {
  let uploadedImage = null;

  try {
    // 1. Validate that an image was attached
    if (!req.file) {
      return res.status(400).json({ message: "Listing image is required." });
    }

    const { title, description, price, location, country } = req.body;
    let user = await User.findOne({ clerkId: req.auth().userId });
    const owner = user._id;
    // 2. Upload image buffer to ImageKit
    uploadedImage = await imagekit.upload({
      file: req.file.buffer,
      fileName: `${Date.now()}-${req.file.originalname}`,
      folder: "/wanderlust",
    });

    // 3. Create and save the document in MongoDB
    const newListing = new Listing({
      title,
      description,
      price: Number(price), // FormData sends all fields as strings
      location,
      country,
      owner,
      image: {
        url: uploadedImage.url,
        fileId: uploadedImage.fileId,
      },
    });

    const savedListing = await newListing.save();

    // 4. Return the saved document
    res.status(201).json(savedListing);
  } catch (err) {
    // Rollback: if ImageKit upload succeeded but MongoDB save failed, remove the orphaned file
    if (uploadedImage?.fileId) {
      await imagekit.deleteFile(uploadedImage.fileId).catch(() => {});
    }

    res.status(500).json({
      message: err.message || "Failed to save listing to database.",
    });
  }
});

export default router;
