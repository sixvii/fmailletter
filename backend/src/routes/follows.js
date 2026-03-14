const express = require("express");
const mongoose = require("mongoose");
const auth = require("../middleware/auth");
const Follow = require("../models/Follow");
const User = require("../models/User");
const mapUserProfile = require("../utils/mapUserProfile");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const follows = await Follow.find({ followerId: req.user._id }).sort({ createdAt: -1 });
    const ids = follows.map((f) => f.followingId);

    const users = await User.find({ _id: { $in: ids } });
    const userMap = new Map(users.map((u) => [u._id.toString(), u]));

    const items = follows
      .map((f) => {
        const target = userMap.get(f.followingId.toString());
        if (!target) return null;
        return {
          ...mapUserProfile(target),
          follow_id: f._id.toString(),
        };
      })
      .filter(Boolean);

    return res.json({ follows: items });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load follows", error: error.message });
  }
});

router.post("/:userId", auth, async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const target = await User.findById(userId);
    if (!target) {
      return res.status(404).json({ message: "User not found" });
    }

    const follow = await Follow.findOneAndUpdate(
      { followerId: req.user._id, followingId: userId },
      { followerId: req.user._id, followingId: userId },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({ follow_id: follow._id.toString() });
  } catch (error) {
    return res.status(500).json({ message: "Failed to follow user", error: error.message });
  }
});

router.delete("/:followId", auth, async (req, res) => {
  try {
    const { followId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(followId)) {
      return res.status(400).json({ message: "Invalid follow id" });
    }

    const deleted = await Follow.findOneAndDelete({
      _id: followId,
      followerId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Follow relation not found" });
    }

    return res.json({ message: "Unfollowed" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to unfollow", error: error.message });
  }
});

module.exports = router;
