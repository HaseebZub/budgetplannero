const cron = require("node-cron")
const Committee = require("../models/Committee")
const Winner = require("../models/Winner")

// Function to check and update committee status
const updateCommitteeStatus = async () => {
  try {
    const currentDate = new Date()

    // Find active committees that have reached their end date
    const committees = await Committee.find({
      status: "active",
      endDate: { $lte: currentDate },
    }).populate("members.user")

    for (const committee of committees) {
      // Get members who have contributed
      const contributingMembers = committee.members.filter((member) => member.hasContributed)

      // If no one contributed, mark as completed without a winner
      if (contributingMembers.length === 0) {
        committee.status = "completed"
        await committee.save()
        continue
      }

      // Select a random winner from contributing members
      const winnerIndex = Math.floor(Math.random() * contributingMembers.length)
      const winner = contributingMembers[winnerIndex]

      // Calculate total pot
      const totalAmount = contributingMembers.length * committee.amount

      // Record winner
      committee.winner = {
        user: winner.user._id,
        date: currentDate,
      }

      committee.status = "completed"
      await committee.save()

      // Create winner record
      await Winner.create({
        user: winner.user._id,
        committee: committee._id,
        amount: totalAmount,
        date: currentDate,
      })
    }

    console.log(`Updated ${committees.length} committees`)
  } catch (err) {
    console.error("Error in committee scheduler:", err)
  }
}

// Schedule to run daily at midnight
const startScheduler = () => {
  cron.schedule("0 0 * * *", () => {
    console.log("Running committee status update scheduler...")
    updateCommitteeStatus()
  })

  console.log("Committee scheduler initialized")
}

module.exports = { startScheduler, updateCommitteeStatus }
