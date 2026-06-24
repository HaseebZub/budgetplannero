const mongoose = require("mongoose")

const ActivityLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  action: {
    type: String,
    required: true,
    enum: [
      // User actions
      "user_login",
      "user_logout",
      "user_register",
      "user_update",
      "user_status_change",
      "password_reset_request",
      "password_reset_complete",
      "profile_view",
      "profile_update",
      "file_upload",
      "file_download",

      // Committee actions
      "committee_create",
      "committee_join",
      "committee_leave",
      "committee_contribute",
      "committee_status_change",
      "committee_message",
      "committee_view",

      // Expense actions
      "expense_add",
      "expense_update",
      "expense_delete",
      "expense_view",

      // Admin actions
      "admin_login",
      "admin_user_update",
      "admin_user_delete",
      "admin_committee_update",
      "admin_committee_delete",
      "admin_report_generate",
      "admin_action",
    ],
  },
  details: {
    type: Object,
  },
  ip: {
    type: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
})

// Index for faster queries
ActivityLogSchema.index({ user: 1, timestamp: -1 })
ActivityLogSchema.index({ action: 1, timestamp: -1 })

module.exports = mongoose.model("ActivityLog", ActivityLogSchema)
