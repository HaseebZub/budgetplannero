const express = require("express")
const router = express.Router()
const path = require("path")
const fs = require("fs")
const User = require("../models/User")
const ActivityLog = require("../models/ActivityLog")
const { authenticate } = require("../middleware/auth")
const { logActivity } = require("../middleware/activityLogger")

// Apply authentication middleware to all routes
router.use(authenticate)

// @route   GET /api/profile
// @desc    Get current user's profile
// @access  Private
router.get("/", async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("followers", "name email avatar")
      .populate("following", "name email avatar")

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    res.json(user)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   PUT /api/profile
// @desc    Update user profile
// @access  Private
router.put("/", async (req, res) => {
  try {
    const { name, email, monthlyIncome, avatar } = req.body

    // Build profile object
    const profileFields = {}
    if (name) profileFields.name = name
    if (email) profileFields.email = email
    if (monthlyIncome !== undefined) profileFields.monthlyIncome = monthlyIncome
    if (avatar) profileFields.avatar = avatar

    // Update user
    const user = await User.findByIdAndUpdate(req.user._id, { $set: profileFields }, { new: true }).select("-password")

    res.json(user)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/profile/follow/:id
// @desc    Follow a user
// @access  Private
router.post("/follow/:id", async (req, res) => {
  try {
    // Check if user exists
    const userToFollow = await User.findById(req.params.id)
    if (!userToFollow) {
      return res.status(404).json({ message: "User not found" })
    }

    // Check if already following
    if (req.user.following.includes(req.params.id)) {
      return res.status(400).json({ message: "Already following this user" })
    }

    // Add to following
    await User.findByIdAndUpdate(req.user._id, { $push: { following: req.params.id } })

    // Add to followers
    await User.findByIdAndUpdate(req.params.id, { $push: { followers: req.user._id } })

    res.json({ message: "User followed successfully" })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/profile/unfollow/:id
// @desc    Unfollow a user
// @access  Private
router.post("/unfollow/:id", async (req, res) => {
  try {
    // Check if user exists
    const userToUnfollow = await User.findById(req.params.id)
    if (!userToUnfollow) {
      return res.status(404).json({ message: "User not found" })
    }

    // Check if following
    if (!req.user.following.includes(req.params.id)) {
      return res.status(400).json({ message: "Not following this user" })
    }

    // Remove from following
    await User.findByIdAndUpdate(req.user._id, { $pull: { following: req.params.id } })

    // Remove from followers
    await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user._id } })

    res.json({ message: "User unfollowed successfully" })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/profile/activity
// @desc    Get current user's activity history
// @access  Private
router.get("/activity", logActivity("profile_view"), async (req, res) => {
  try {
    const { limit = 50, action, startDate, endDate } = req.query

    // Build query
    const query = { user: req.user._id }

    if (action) {
      query.action = action
    }

    if (startDate || endDate) {
      query.timestamp = {}
      if (startDate) {
        query.timestamp.$gte = new Date(startDate)
      }
      if (endDate) {
        query.timestamp.$lte = new Date(endDate)
      }
    }

    // Get logs with pagination
    const logs = await ActivityLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))

    res.json(logs)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/profile/activity/export
// @desc    Export user's activity history as CSV or PDF
// @access  Private
router.get("/activity/export", logActivity("file_download"), async (req, res) => {
  try {
    const { startDate, endDate, action, format = 'csv' } = req.query

    // Build query
    const query = { user: req.user._id }

    if (action) {
      query.action = action
    }

    if (startDate || endDate) {
      query.timestamp = {}
      if (startDate) {
        query.timestamp.$gte = new Date(startDate)
      }
      if (endDate) {
        query.timestamp.$lte = new Date(endDate)
      }
    }

    // Get logs
    const logs = await ActivityLog.find(query)
      .sort({ timestamp: -1 })
      .limit(1000)

    // Format data for export
    const processedData = logs.map(log => ({
      Date: new Date(log.timestamp).toLocaleString(),
      Action: log.action.replace(/_/g, ' '),
      IP: log.ip || 'N/A',
      Details: log.details ? JSON.stringify(log.details) : 'N/A'
    }))

    // Import the export utilities
    const { exportToCsv, exportToPdf } = require("../utils/reportExporter")

    let filePath;
    if (format.toLowerCase() === 'pdf') {
      // Export to PDF
      filePath = exportToPdf(processedData, "Activity History Report", `activity_history_${Date.now()}`)
    } else {
      // Export to CSV
      filePath = exportToCsv(processedData, `activity_history_${Date.now()}`)
    }

    // Send file
    res.download(filePath, path.basename(filePath), (err) => {
      if (err) {
        console.error("Error sending file:", err)
      }

      // Delete file after sending
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) {
          console.error("Error deleting file:", unlinkErr)
        }
      })
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
