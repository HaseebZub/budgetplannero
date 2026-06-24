const express = require("express")
const router = express.Router()
const Committee = require("../models/Committee")
const User = require("../models/User")
const ActivityLog = require("../models/ActivityLog")
const { authenticate } = require("../middleware/auth")
const { logActivity } = require("../middleware/activityLogger")
const { filterText, containsBannedWords } = require("../utils/contentFilter")
const notificationService = require("../utils/notificationService")

// Apply authentication middleware to all routes
router.use(authenticate)

// @route   GET /api/committees
// @desc    Get all committees for the current user
// @access  Private
router.get("/", async (req, res) => {
  try {
    // Find committees where user is a member or creator
    const committees = await Committee.find({
      $or: [{ creator: req.user._id }, { "members.user": req.user._id }],
    })
      .populate("creator", "name email avatar")
      .populate("members.user", "name email avatar")
      .populate("winner.user", "name email avatar")
      .sort({ createdAt: -1 })

    res.json(committees)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/committees/:id
// @desc    Get a committee by ID
// @access  Private
router.get("/:id", async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id)
      .populate("creator", "name email avatar")
      .populate("members.user", "name email avatar")
      .populate("winner.user", "name email avatar")
      .populate("messages.sender", "name email avatar")

    if (!committee) {
      return res.status(404).json({ message: "Committee not found" })
    }

    res.json(committee)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/committees
// @desc    Create a new committee
// @access  Private
router.post("/", async (req, res) => {
  try {
    const { name, type, amount, startDate, endDate } = req.body

    // Create new committee
    const newCommittee = new Committee({
      name,
      type,
      amount,
      startDate,
      endDate,
      creator: req.user._id,
      status: "active", // Auto-approve for now, in real app might be "pending"
      members: [{ user: req.user._id, hasContributed: false }], // Creator is automatically a member
    })

    const committee = await newCommittee.save()

    // Populate user data
    await committee.populate("creator", "name email avatar")
    await committee.populate("members.user", "name email avatar")

    res.status(201).json(committee)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/committees/:id/join
// @desc    Join a committee
// @access  Private
router.post("/:id/join", async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id)

    if (!committee) {
      return res.status(404).json({ message: "Committee not found" })
    }

    // Check if user is already a member
    const isMember = committee.members.some((member) => member.user.toString() === req.user._id.toString())

    if (isMember) {
      return res.status(400).json({ message: "Already a member of this committee" })
    }

    // Add user to members
    committee.members.push({ user: req.user._id, hasContributed: false })
    await committee.save()

    // Populate user data
    await committee.populate("creator", "name email avatar")
    await committee.populate("members.user", "name email avatar")
    await committee.populate("winner.user", "name email avatar")

    res.json(committee)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/committees/:id/contribute
// @desc    Contribute to a committee
// @access  Private
router.post("/:id/contribute", async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id)

    if (!committee) {
      return res.status(404).json({ message: "Committee not found" })
    }

    // Check if committee is active
    if (committee.status !== "active") {
      return res.status(400).json({ message: "Cannot contribute to inactive committee" })
    }

    // Find member
    const memberIndex = committee.members.findIndex((member) => member.user.toString() === req.user._id.toString())

    if (memberIndex === -1) {
      return res.status(400).json({ message: "Not a member of this committee" })
    }

    // Check if already contributed
    if (committee.members[memberIndex].hasContributed) {
      return res.status(400).json({ message: "Already contributed to this committee" })
    }

    // Update contribution status
    committee.members[memberIndex].hasContributed = true
    await committee.save()

    // Check if all members have contributed
    const allContributed = committee.members.every((member) => member.hasContributed)

    // If all members have contributed, select a winner
    if (allContributed) {
      // Get eligible members (those who have contributed)
      const eligibleMembers = committee.members.filter((member) => member.hasContributed)

      // Randomly select a winner
      const winnerIndex = Math.floor(Math.random() * eligibleMembers.length)
      const winner = eligibleMembers[winnerIndex]

      // Update committee with winner
      committee.winner = {
        user: winner.user,
        date: new Date(),
      }

      committee.status = "completed"
      await committee.save()
    }

    // Populate user data
    await committee.populate("creator", "name email avatar")
    await committee.populate("members.user", "name email avatar")
    await committee.populate("winner.user", "name email avatar")

    // Send notifications
    const contributorName = req.user.name || "A committee member"

    // If a winner was selected, notify them
    if (committee.status === "completed" && committee.winner) {
      await notificationService.createActionCompletedNotification(
        committee.winner.user,
        "Committee Completed - You Won!",
        `You have been selected as the winner of the ${committee.name} committee.`,
        { type: "committee", id: committee._id }
      )
    }

    // Notify committee creator about the contribution
    if (committee.creator.toString() !== req.user._id.toString()) {
      await notificationService.createActionCompletedNotification(
        committee.creator,
        "New Contribution",
        `${contributorName} has contributed to the ${committee.name} committee.`,
        { type: "committee", id: committee._id }
      )
    }

    res.json(committee)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/committees/:id/messages
// @desc    Send a message in committee chat
// @access  Private
router.post("/:id/messages", logActivity("committee_message"), async (req, res) => {
  try {
    const { text } = req.body

    if (!text || text.trim() === "") {
      return res.status(400).json({ message: "Message text is required" })
    }

    const committee = await Committee.findById(req.params.id)

    if (!committee) {
      return res.status(404).json({ message: "Committee not found" })
    }

    // Check if user is a member
    const isMember = committee.members.some((member) => member.user.toString() === req.user._id.toString())

    if (!isMember) {
      return res.status(403).json({ message: "Only members can send messages" })
    }

    // Check for banned words
    if (containsBannedWords(text)) {
      // Log the attempt to send inappropriate content
      const activityLog = new ActivityLog({
        user: req.user._id,
        action: "committee_message",
        details: {
          committee: committee._id,
          originalText: text,
          filtered: true,
          reason: "Contains banned words"
        },
      })
      await activityLog.save()

      // Filter the text
      const filteredText = filterText(text)

      // Add message with filtered text
      const newMessage = {
        sender: req.user._id,
        text: filteredText,
        timestamp: new Date(),
      }

      committee.messages.push(newMessage)
      await committee.save()

      // Get the newly added message with populated sender
      const populatedCommittee = await Committee.findById(req.params.id).populate("messages.sender", "name email avatar")
      const addedMessage = populatedCommittee.messages[populatedCommittee.messages.length - 1]

      // Return the filtered message with a warning
      return res.status(201).json({
        message: addedMessage,
        warning: "Your message contained inappropriate content and has been filtered."
      })
    }

    // Add message (no banned words)
    const newMessage = {
      sender: req.user._id,
      text,
      timestamp: new Date(),
    }

    committee.messages.push(newMessage)
    await committee.save()

    // Get the newly added message with populated sender
    const populatedCommittee = await Committee.findById(req.params.id)
      .populate("creator", "name email avatar")
      .populate("members.user", "name email avatar")
      .populate("messages.sender", "name email avatar")

    const addedMessage = populatedCommittee.messages[populatedCommittee.messages.length - 1]

    // Send notifications to all committee members except the sender
    const senderName = req.user.name || "A committee member"

    // Create notifications for all other members
    const notificationPromises = committee.members
      .filter(member => member.user.toString() !== req.user._id.toString())
      .map(member => {
        return notificationService.createNewMessageNotification(
          member.user,
          "New Message in Committee",
          `${senderName} sent a message in ${committee.name}`,
          { type: "committee", id: committee._id }
        )
      })

    // Execute all notification creations in parallel
    await Promise.all(notificationPromises)

    res.status(201).json(addedMessage)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
