const express = require("express");
const User = require("../models/User");
const Follow = require("../models/Follow");
const auth = require("../middleware/auth");
const mapUserProfile = require("../utils/mapUserProfile");

const router = express.Router();

router.get("/me", auth, async (req, res) => {
  return res.json({ profile: mapUserProfile(req.user) });
});

router.put("/me", auth, async (req, res) => {
  try {
    const { name, username, phone, gender, avatar_url, accent_color } = req.body;

    if (username) {
      const normalizedUsername = username.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,30}$/.test(normalizedUsername)) {
        return res.status(400).json({
          message: "Username must be 3-30 characters and use only letters, numbers, or underscore",
        });
      }

      const existing = await User.findOne({
        username: normalizedUsername,
        _id: { $ne: req.user._id },
      });
      if (existing) {
        return res.status(409).json({ message: "Username already exists, take another one" });
      }
      req.user.username = normalizedUsername;
    } else if (username === "") {
      req.user.username = null;
    }

    if (name !== undefined) req.user.name = name;
    if (phone !== undefined) req.user.phone = phone || null;
    if (gender !== undefined) req.user.gender = gender || null;
    if (avatar_url !== undefined) req.user.avatarUrl = avatar_url || null;
    if (accent_color !== undefined) req.user.accentColor = accent_color || null;

    await req.user.save();

    return res.json({ profile: mapUserProfile(req.user) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
});

router.get("/search", auth, async (req, res) => {
  try {
    const q = (req.query.q || "").toString().trim();
    if (!q) {
      return res.json({ results: [] });
    }

    const regex = new RegExp(q, "i");
    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [{ name: regex }, { username: regex }, { phone: regex }],
    })
      .sort({ createdAt: -1 })
      .limit(25);

    const following = await Follow.find({ followerId: req.user._id }).select("followingId");
    const followingIds = new Set(following.map((f) => f.followingId.toString()));

    return res.json({
      results: users.map((u) => ({
        ...mapUserProfile(u),
        is_following: followingIds.has(u._id.toString()),
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: "Search failed", error: error.message });
  }
});

module.exports = router;
