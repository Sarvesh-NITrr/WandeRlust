import express from "express";
import multer from "multer";
import ImageKit from "imagekit";
import Listing from "../models/listing.model.js";
import User from "../models/user.model.js";

const router = express.Router();

// Store file temporarily in RAM before sending buffer to ImageKit
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 5MB limit
});

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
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
