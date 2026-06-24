import { useExpenses } from "../../hooks/useExpenses"
import { useProfile } from "../../hooks/useProfile"
import { TrendingUpIcon, TrendingDownIcon, DollarSignIcon, AlertCircleIcon, LightbulbIcon } from "lucide-react"

const BudgetSummary = () => {
  const { expenses } = useExpenses()
  const { profile } = useProfile()

  const monthlyIncome = profile?.monthlyIncome || 0

  // Calculate total expenses for the current month
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(currentDate)

  const currentMonthExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.date)
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear
  })

  const totalExpenses = currentMonthExpenses.reduce((total, expense) => total + expense.amount, 0)

  // Calculate savings or loss
  const balance = monthlyIncome - totalExpenses
  const isPositive = balance >= 0

  // Calculate percentage of income spent
  const spentPercentage = monthlyIncome > 0 ? (totalExpenses / monthlyIncome) * 100 : 0

  // Generate savings tip based on spending pattern
  let savingsTip = ""
  let tipIcon = <LightbulbIcon size={18} className="text-yellow-500 mr-2 flex-shrink-0" />

  if (spentPercentage > 90) {
    savingsTip = "You're spending almost all your income. Try to reduce non-essential expenses."
    tipIcon = <AlertCircleIcon size={18} className="text-red-500 mr-2 flex-shrink-0" />
  } else if (spentPercentage > 70) {
    savingsTip = "Consider setting aside more for savings. Aim for at least 20% of your income."
    tipIcon = <AlertCircleIcon size={18} className="text-orange-500 mr-2 flex-shrink-0" />
  } else if (spentPercentage > 50) {
    savingsTip = "You're doing well! Keep tracking your expenses to maintain your savings rate."
  } else {
    savingsTip = "Great job saving! Consider investing some of your savings for long-term growth."
  }

  return (
    <div className="card p-5 transition-all hover:translate-y-[-2px]">
      <div className="flex flex-wrap items-center justify-between mb-5">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
          <span className="bg-gradient-primary bg-clip-text text-transparent">{monthName}</span> Budget Summary
        </h3>
        <div className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary/10 text-primary dark:bg-primary-dark/20 dark:text-primary-light">
          {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="card p-4 border-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 hover:shadow-lg transition-all">
          <div className="flex items-center mb-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center mr-3">
              <DollarSignIcon className="text-blue-600 dark:text-blue-400" size={20} />
            </div>
            <div>
              <h4 className="text-sm font-medium text-blue-700 dark:text-blue-300">Monthly Income</h4>
              <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">${monthlyIncome.toFixed(2)}</p>
            </div>
          </div>
          <div className="h-1 w-full bg-blue-200 dark:bg-blue-800 rounded-full"></div>
        </div>

        <div className="card p-4 border-0 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/20 hover:shadow-lg transition-all">
          <div className="flex items-center mb-3">
            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center mr-3">
              <TrendingDownIcon className="text-red-600 dark:text-red-400" size={20} />
            </div>
            <div>
              <h4 className="text-sm font-medium text-red-700 dark:text-red-300">Total Expenses</h4>
              <p className="text-2xl font-bold text-red-800 dark:text-red-200">${totalExpenses.toFixed(2)}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="w-full mr-2">
              <div className="h-1 w-full bg-red-200 dark:bg-red-800 rounded-full">
                <div
                  className="h-1 rounded-full bg-red-500 dark:bg-red-600"
                  style={{ width: `${Math.min(spentPercentage, 100)}%` }}
                ></div>
              </div>
            </div>
            <span className="text-xs font-medium text-red-600 dark:text-red-400 whitespace-nowrap">
              {spentPercentage.toFixed(0)}%
            </span>
          </div>
        </div>

        <div
          className={`card p-4 border-0 ${
            isPositive
              ? "bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/20"
              : "bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/20"
          } hover:shadow-lg transition-all`}
        >
          <div className="flex items-center mb-3">
            <div className={`w-10 h-10 rounded-full ${
              isPositive
                ? "bg-green-100 dark:bg-green-900/50"
                : "bg-orange-100 dark:bg-orange-900/50"
              } flex items-center justify-center mr-3`}
            >
              {isPositive ? (
                <TrendingUpIcon className="text-green-600 dark:text-green-400" size={20} />
              ) : (
                <TrendingDownIcon className="text-orange-600 dark:text-orange-400" size={20} />
              )}
            </div>
            <div>
              <h4 className={`text-sm font-medium ${
                isPositive
                  ? "text-green-700 dark:text-green-300"
                  : "text-orange-700 dark:text-orange-300"
              }`}>
                {isPositive ? "Savings" : "Deficit"}
              </h4>
              <p className={`text-2xl font-bold ${
                isPositive
                  ? "text-green-800 dark:text-green-200"
                  : "text-orange-800 dark:text-orange-200"
              }`}>
                ${Math.abs(balance).toFixed(2)}
              </p>
            </div>
          </div>
          <div className={`h-1 w-full ${
            isPositive
              ? "bg-green-200 dark:bg-green-800"
              : "bg-orange-200 dark:bg-orange-800"
            } rounded-full`}></div>
        </div>
      </div>

      <div className="card p-4 border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 mb-5 hover:shadow-md transition-all">
        <div className="flex items-start">
          {tipIcon}
          <div>
            <h4 className="text-sm font-medium mb-1 text-gray-800 dark:text-gray-200">Financial Tip</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">{savingsTip}</p>
          </div>
        </div>
      </div>

      {/* Progress bar showing percentage of income spent */}
      <div className="mt-4">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Monthly Budget Usage</h4>
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
            {spentPercentage.toFixed(0)}% used
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${
              spentPercentage > 90
                ? "bg-gradient-to-r from-red-500 to-red-600"
                : spentPercentage > 70
                  ? "bg-gradient-to-r from-orange-400 to-orange-500"
                  : "bg-gradient-to-r from-green-400 to-green-500"
            }`}
            style={{ width: `${Math.min(spentPercentage, 100)}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  )
}

export default BudgetSummary
