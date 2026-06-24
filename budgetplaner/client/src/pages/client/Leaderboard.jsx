"use client"
import Layout from "../../components/common/Layout"
import WinnersList from "../../components/leaderboard/WinnersList"
import { useAuth } from "../../context/AuthContext"
import { TrophyIcon } from "lucide-react"

const Leaderboard = () => {
  const { user } = useAuth()

  // Mock data for winners
  const winners = [
    {
      user: { _id: "1", name: "John Doe" },
      committee: { name: "Monthly Savings" },
      amount: 1200,
      date: "2023-04-15",
    },
    {
      user: { _id: "2", name: "Jane Smith" },
      committee: { name: "Weekly Fund" },
      amount: 350,
      date: "2023-04-10",
    },
    {
      user: { _id: user?._id, name: user?.name },
      committee: { name: "Yearly Investment" },
      amount: 5000,
      date: "2023-03-20",
    },
    {
      user: { _id: "3", name: "Mike Johnson" },
      committee: { name: "Emergency Fund" },
      amount: 800,
      date: "2023-03-15",
    },
    {
      user: { _id: "4", name: "Sarah Williams" },
      committee: { name: "Holiday Savings" },
      amount: 1500,
      date: "2023-02-28",
    },
  ]

  // Filter for user's wins
  const userWins = winners.filter((winner) => winner.user._id === user?._id)

  return (
    <Layout title="Leaderboard">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 col-span-full md:col-span-1">
          <div className="flex items-center mb-4">
            <TrophyIcon className="text-yellow-500 mr-3" size={24} />
            <h3 className="text-xl font-medium text-gray-800 dark:text-white">Your Wins</h3>
          </div>

          {userWins.length === 0 ? (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400">
              You haven't won any committees yet. Join more committees to increase your chances!
            </div>
          ) : (
            <div className="space-y-4">
              {userWins.map((win, index) => (
                <div key={index} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-800 dark:text-white">{win.committee.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {new Date(win.date).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-lg font-bold text-primary dark:text-primary-dark">
                      ${win.amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <WinnersList winners={winners} />
        </div>
      </div>
    </Layout>
  )
}

export default Leaderboard
