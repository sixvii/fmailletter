const mongoose = require("mongoose");

const attachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    type: { type: String, enum: ["image", "video", "audio", "document"], required: true },
    name: { type: String, required: true },
  },
  { _id: false }
);

const letterSchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    senderUsername: { type: String, default: null, trim: true },
    recipientUsername: { type: String, required: true, lowercase: true, trim: true },
    recipientPhone: { type: String, default: null, trim: true },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    deliveryDate: { type: Date, required: true },
    isLocked: { type: Boolean, default: true },
    isRead: { type: Boolean, default: false },
    attachments: { type: [attachmentSchema], default: [] },
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Letter", default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Letter", letterSchema);
