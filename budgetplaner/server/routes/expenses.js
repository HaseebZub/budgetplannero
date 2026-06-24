const express = require("express")
const router = express.Router()
const Expense = require("../models/Expense")
const { authenticate } = require("../middleware/auth")

// Apply authentication middleware to all routes
router.use(authenticate)

// @route   GET /api/expenses
// @desc    Get all expenses for the current user
// @access  Private
router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 })
    res.json(expenses)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/expenses
// @desc    Create a new expense
// @access  Private
router.post("/", async (req, res) => {
  try {
    const { amount, category, date, note } = req.body

    const newExpense = new Expense({
      user: req.user._id,
      amount,
      category,
      date,
      note,
    })

    const expense = await newExpense.save()
    res.status(201).json(expense)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   PUT /api/expenses/:id
// @desc    Update an expense
// @access  Private
router.put("/:id", async (req, res) => {
  try {
    const { amount, category, date, note } = req.body

    // Check if expense exists
    let expense = await Expense.findById(req.params.id)

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" })
    }

    // Check if expense belongs to user
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" })
    }

    // Update
    expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true })

    res.json(expense)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
// @access  Private
router.delete("/:id", async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id)

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" })
    }

    // Check if expense belongs to user
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" })
    }

    await Expense.findByIdAndRemove(req.params.id)

    res.json({ message: "Expense removed" })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
