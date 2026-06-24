const mongoose = require("mongoose")

const WinnerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  committee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Committee",
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
})

module.exports = mongoose.model("Winner", WinnerSchema)
