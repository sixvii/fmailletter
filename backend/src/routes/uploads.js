const express = require("express");
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const auth = require("../middleware/auth");

const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

function uploadBufferToCloudinary(fileBuffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });
    stream.end(fileBuffer);
  });
}

router.post("/", auth, upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return res.status(500).json({
      message: "Cloudinary is not configured",
      error: "Missing CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET",
    });
  }

  try {
    const uploadResult = await uploadBufferToCloudinary(req.file.buffer, {
      folder: "letter-app/uploads",
      resource_type: "auto",
      public_id: `${req.user._id.toString()}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      use_filename: false,
      unique_filename: true,
    });

    return res.status(201).json({
      url: uploadResult.secure_url,
      name: req.file.originalname,
      type: req.file.mimetype,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Upload to Cloudinary failed",
      error: error.message,
      code: error.http_code || error.name || "UPLOAD_ERROR",
    });
  }
});

module.exports = router;
