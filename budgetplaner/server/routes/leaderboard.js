const express = require("express")
const router = express.Router()
const Winner = require("../models/Winner")
const { authenticate } = require("../middleware/auth")

// Apply authentication middleware to all routes
router.use(authenticate)

// @route   GET /api/leaderboard
// @desc    Get all winners for leaderboard
// @access  Private
router.get("/", async (req, res) => {
  try {
    const winners = await Winner.find()
      .populate("user", "name email avatar")
      .populate("committee", "name type amount")
      .sort({ date: -1 })

    res.json(winners)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/leaderboard/user
// @desc    Get current user's wins
// @access  Private
router.get("/user", async (req, res) => {
  try {
    const userWins = await Winner.find({ user: req.user._id })
      .populate("committee", "name type amount")
      .sort({ date: -1 })

    res.json(userWins)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router

