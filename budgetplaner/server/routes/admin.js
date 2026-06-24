const express = require("express")
const router = express.Router()
const path = require("path")
const fs = require("fs")
const User = require("../models/User")
const Committee = require("../models/Committee")
const Expense = require("../models/Expense")
const ActivityLog = require("../models/ActivityLog")
const Winner = require("../models/Winner")
const { authenticate, isAdmin } = require("../middleware/auth")
const { logActivity } = require("../middleware/activityLogger")
const { exportToCsv, exportToPdf, processDataForExport } = require("../utils/reportExporter")

// Apply authentication and admin middleware to all routes
router.use(authenticate, isAdmin)

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 })
    res.json(users)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   PUT /api/admin/users/:id/status
// @desc    Update user status (activate, suspend, ban)
// @access  Private/Admin
router.put("/users/:id/status", async (req, res) => {
  try {
    const { action } = req.body

    if (!["activate", "suspend", "ban"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" })
    }

    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    // Update status based on action
    if (action === "activate") {
      user.status = "active"
    } else if (action === "suspend") {
      user.status = "suspended"
    } else if (action === "ban") {
      user.status = "banned"
    }

    await user.save()

    res.json(user)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/admin/committees
// @desc    Get all committees
// @access  Private/Admin
router.get("/committees", async (req, res) => {
  try {
    const committees = await Committee.find()
      .populate("creator", "name email")
      .populate("members.user", "name email")
      .populate("winner.user", "name email")
      .sort({ createdAt: -1 })

    res.json(committees)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   PUT /api/admin/committees/:id/status
// @desc    Update committee status (approve, reject, complete)
// @access  Private/Admin
router.put("/committees/:id/status", async (req, res) => {
  try {
    const { status } = req.body

    if (!["pending", "active", "completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" })
    }

    const committee = await Committee.findById(req.params.id)

    if (!committee) {
      return res.status(404).json({ message: "Committee not found" })
    }

    committee.status = status
    await committee.save()

    res.json(committee)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/admin/stats
// @desc    Get system statistics
// @access  Private/Admin
router.get("/stats", async (req, res) => {
  try {
    // Get user stats
    const totalUsers = await User.countDocuments()
    const activeUsers = await User.countDocuments({ status: "active" })
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: new Date(new Date().setDate(1)) }, // First day of current month
    })

    // Get committee stats
    const totalCommittees = await Committee.countDocuments()
    const activeCommittees = await Committee.countDocuments({ status: "active" })
    const completedCommittees = await Committee.countDocuments({ status: "completed" })

    // Get expense stats
    const expenses = await Expense.find()
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)

    // Get category breakdown
    const categories = {}
    expenses.forEach((expense) => {
      if (!categories[expense.category]) {
        categories[expense.category] = 0
      }
      categories[expense.category] += expense.amount
    })

    // Format category data for charts
    const categoryData = Object.keys(categories).map((category) => ({
      name: category,
      value: categories[category],
    }))

    res.json({
      users: {
        total: totalUsers,
        active: activeUsers,
        newThisMonth: newUsersThisMonth,
      },
      committees: {
        total: totalCommittees,
        active: activeCommittees,
        completed: completedCommittees,
      },
      expenses: {
        total: totalExpenses,
        categories: categoryData,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Private/Admin
router.delete("/users/:id", logActivity("admin_action"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    // Delete user's expenses
    await Expense.deleteMany({ user: req.params.id })

    // Remove user from committees
    await Committee.updateMany({ "members.user": req.params.id }, { $pull: { members: { user: req.params.id } } })

    // Delete user
    await User.findByIdAndRemove(req.params.id)

    res.json({ message: "User deleted successfully" })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   PUT /api/admin/users/:id/reset-password
// @desc    Reset a user's password
// @access  Private/Admin
router.put("/users/:id/reset-password", logActivity("admin_action"), async (req, res) => {
  try {
    const { newPassword } = req.body

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" })
    }

    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    // Update password
    user.password = newPassword
    await user.save()

    res.json({ message: "Password reset successfully" })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/admin/activity-logs
// @desc    Get all activity logs
// @access  Private/Admin
router.get("/activity-logs", async (req, res) => {
  try {
    const { limit = 100, action, userId, startDate, endDate } = req.query

    // Build query
    const query = {}

    if (action) {
      query.action = action
    }

    if (userId) {
      query.user = userId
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
      .populate("user", "name email")
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))

    res.json(logs)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/admin/activity-logs/user/:id
// @desc    Get activity logs for a specific user
// @access  Private/Admin
router.get("/activity-logs/user/:id", async (req, res) => {
  try {
    const { limit = 50 } = req.query

    const logs = await ActivityLog.find({ user: req.params.id })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))

    res.json(logs)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/admin/content-moderation
// @desc    Get messages that were filtered for inappropriate content
// @access  Private/Admin
router.get("/content-moderation", async (req, res) => {
  try {
    const logs = await ActivityLog.find({
      action: "committee_message",
      "details.filtered": true
    })
      .populate("user", "name email")
      .sort({ timestamp: -1 })
      .limit(100)

    res.json(logs)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/admin/reports/users/export
// @desc    Export users data as CSV or PDF
// @access  Private/Admin
router.get("/reports/users/export", async (req, res) => {
  try {
    const { format = 'csv' } = req.query;
    const users = await User.find().select("-password").sort({ createdAt: -1 })

    // Process data for export
    const processedData = processDataForExport(users.map(user => user.toObject()))

    let filePath;
    if (format.toLowerCase() === 'pdf') {
      // Export to PDF
      filePath = exportToPdf(processedData, "Users Report", `users_${Date.now()}`)
    } else {
      // Export to CSV
      filePath = exportToCsv(processedData, `users_${Date.now()}`)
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

// @route   GET /api/admin/reports/committees/export
// @desc    Export committees data as CSV or PDF
// @access  Private/Admin
router.get("/reports/committees/export", async (req, res) => {
  try {
    const { format = 'csv' } = req.query;
    const committees = await Committee.find()
      .populate("creator", "name email")
      .sort({ createdAt: -1 })

    // Process data for export
    const processedData = processDataForExport(committees.map(committee => {
      const obj = committee.toObject()
      // Simplify nested data
      obj.creator = obj.creator ? obj.creator.name : 'Unknown'
      obj.memberCount = obj.members ? obj.members.length : 0
      delete obj.members // Remove complex arrays
      delete obj.messages
      return obj
    }))

    let filePath;
    if (format.toLowerCase() === 'pdf') {
      // Export to PDF
      filePath = exportToPdf(processedData, "Committees Report", `committees_${Date.now()}`)
    } else {
      // Export to CSV
      filePath = exportToCsv(processedData, `committees_${Date.now()}`)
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

// @route   GET /api/admin/reports/activity/export
// @desc    Export activity logs as CSV or PDF
// @access  Private/Admin
router.get("/reports/activity/export", async (req, res) => {
  try {
    const { startDate, endDate, action, format = 'csv' } = req.query

    // Build query
    const query = {}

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

    const logs = await ActivityLog.find(query)
      .populate("user", "name email")
      .sort({ timestamp: -1 })
      .limit(1000)

    // Process data for export
    const processedData = processDataForExport(logs.map(log => {
      const obj = log.toObject()
      // Simplify user data
      obj.userName = obj.user ? obj.user.name : 'Unknown'
      obj.userEmail = obj.user ? obj.user.email : 'Unknown'
      delete obj.user
      return obj
    }))

    let filePath;
    if (format.toLowerCase() === 'pdf') {
      // Export to PDF
      filePath = exportToPdf(processedData, "Activity Logs Report", `activity_logs_${Date.now()}`)
    } else {
      // Export to CSV
      filePath = exportToCsv(processedData, `activity_logs_${Date.now()}`)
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
