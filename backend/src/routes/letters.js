const express = require("express");
const Letter = require("../models/Letter");
const auth = require("../middleware/auth");

const router = express.Router();

function mapLetterOut(letter, currentUserId) {
  const now = new Date();
  const delivered = now >= new Date(letter.deliveryDate);
  const sender = letter.senderId && typeof letter.senderId === "object" ? letter.senderId : null;
  const effectiveLocked = Boolean(letter.isLocked) && !delivered;
  const canReadContent = delivered || !Boolean(letter.isLocked);
  return {
    id: letter._id.toString(),
    title: letter.title,
    body: canReadContent ? letter.body : "",
    sentDate: letter.createdAt.toISOString(),
    deliveryDate: letter.deliveryDate.toISOString(),
    isLocked: effectiveLocked,
    isRead: letter.isRead,
    senderUsername: letter.senderUsername || undefined,
    senderName: sender ? (sender.name || undefined) : undefined,
    senderAvatarUrl: sender ? (sender.avatarUrl || undefined) : undefined,
    recipientPhone: letter.recipientPhone || undefined,
    recipientName: letter.recipientUsername,
    status: delivered ? "delivered" : "sent",
    attachments:
      canReadContent && letter.attachments && letter.attachments.length > 0
        ? letter.attachments
        : undefined,
    isSender: (sender ? sender._id.toString() : letter.senderId.toString()) === currentUserId.toString(),
  };
}

// Create a letter
router.post("/", auth, async (req, res) => {
  try {
    const { title, body, deliveryDate, isLocked, recipientName, recipientPhone, attachments, replyTo } = req.body;

    if (!title || !body || !deliveryDate || !recipientName) {
      return res.status(400).json({ message: "title, body, deliveryDate, and recipientName are required" });
    }

    const recipientUsername = recipientName.trim().replace(/^@+/, "").toLowerCase();
    if (!recipientUsername) {
      return res.status(400).json({ message: "recipientName is invalid" });
    }

    const letter = await Letter.create({
      senderId: req.user._id,
      senderUsername: req.user.username || null,
      recipientUsername,
      recipientPhone: recipientPhone || null,
      title: title.trim(),
      body,
      deliveryDate: new Date(deliveryDate),
      isLocked: isLocked !== false,
      attachments: Array.isArray(attachments) ? attachments : [],
      replyTo: replyTo || null,
    });

    return res.status(201).json({ letter: mapLetterOut(letter, req.user._id) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create letter", error: error.message });
  }
});

// Get sent letters
router.get("/sent", auth, async (req, res) => {
  try {
    const letters = await Letter.find({ senderId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ letters: letters.map((l) => mapLetterOut(l, req.user._id)) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch sent letters", error: error.message });
  }
});

// Unread received count — must be declared before /:id
router.get("/received/unread-count", auth, async (req, res) => {
  try {
    const username = req.user.username;
    if (!username) return res.json({ count: 0 });

    const count = await Letter.countDocuments({
      recipientUsername: username,
      deliveryDate: { $lte: new Date() },
      isRead: false,
    });
    return res.json({ count });
  } catch (error) {
    return res.status(500).json({ message: "Failed to get unread count", error: error.message });
  }
});

// Get received letters (only delivered)
// Get replies for a letter
router.get("/:id/replies", auth, async (req, res) => {
  try {
    const letterId = req.params.id;
    const replies = await Letter.find({ replyTo: letterId }).sort({ createdAt: 1 });
    return res.json({ replies: replies.map((l) => mapLetterOut(l, req.user._id)) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch replies", error: error.message });
  }
});
router.get("/received", auth, async (req, res) => {
  try {
    const username = req.user.username;
    if (!username) return res.json({ letters: [] });

    const letters = await Letter.find({
      recipientUsername: username,
      deliveryDate: { $lte: new Date() },
    })
      .populate("senderId", "name avatarUrl")
      .sort({ deliveryDate: -1 });

    return res.json({ letters: letters.map((l) => mapLetterOut(l, req.user._id)) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch received letters", error: error.message });
  }
});

// Get a single letter by id
router.get("/:id", auth, async (req, res) => {
  try {
    const letter = await Letter.findById(req.params.id).populate("senderId", "name avatarUrl");
    if (!letter) return res.status(404).json({ message: "Letter not found" });

    const username = req.user.username;
    const senderIdStr = letter.senderId && typeof letter.senderId === "object" ? letter.senderId._id.toString() : letter.senderId.toString();
    const isSender = senderIdStr === req.user._id.toString();
    const isRecipient = username && letter.recipientUsername === username;

    if (!isSender && (!isRecipient || new Date() < new Date(letter.deliveryDate))) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.json({ letter: mapLetterOut(letter, req.user._id) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch letter", error: error.message });
  }
});

// Delete a letter
router.delete("/:id", auth, async (req, res) => {
  try {
    const letter = await Letter.findById(req.params.id);
    if (!letter) return res.status(404).json({ message: "Letter not found" });

    const isSender = letter.senderId.toString() === req.user._id.toString();
    const isRecipient = req.user.username && letter.recipientUsername === req.user.username;

    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await letter.deleteOne();
    return res.json({ message: "Letter deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete letter", error: error.message });
  }
});

// Mark a letter as read
router.patch("/:id/read", auth, async (req, res) => {
  try {
    const letter = await Letter.findById(req.params.id);
    if (!letter) return res.status(404).json({ message: "Letter not found" });

    if (!req.user.username || letter.recipientUsername !== req.user.username) {
      return res.status(403).json({ message: "Forbidden" });
    }

    letter.isRead = true;
    await letter.save();
    return res.json({ message: "Marked as read" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to mark as read", error: error.message });
  }
});

module.exports = router;
