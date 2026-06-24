const mongoose = require("mongoose")

const NotificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  type: {
    type: String,
    enum: ["account_update", "new_message", "action_completed"],
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  relatedResource: {
    type: {
      type: String,
      enum: ["committee", "expense", "user", "system"],
      required: true,
    },
    id: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "relatedResource.type",
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

// Index for faster queries
NotificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 })

module.exports = mongoose.model("Notification", NotificationSchema)
