import { TrophyIcon, CalendarIcon, UsersIcon } from "lucide-react"

const WinnersList = ({ winners }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-medium text-gray-800 dark:text-white">Past Winners</h3>
      </div>

      <div className="p-4">
        {winners.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No winners yet. Join a committee to participate!
          </div>
        ) : (
          <div className="space-y-4">
            {winners.map((winner, index) => (
              <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 flex items-start">
                <div className="mr-4 mt-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      index === 0
                        ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
                        : index === 1
                          ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                          : index === 2
                            ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
                            : "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                    }`}
                  >
                    <TrophyIcon size={20} />
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium text-gray-800 dark:text-white">{winner.user.name}</h4>
                    <span className="text-lg font-bold text-primary dark:text-primary-dark">
                      ${winner.amount.toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-3">
                    <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                      <UsersIcon size={14} className="mr-1" />
                      {winner.committee.name}
                    </div>
                    <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                      <CalendarIcon size={14} className="mr-1" />
                      {new Date(winner.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default WinnersList
