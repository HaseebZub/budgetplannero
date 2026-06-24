"use client"

import { useState } from "react"
import { useExpenses } from "../../hooks/useExpenses"
import { CalendarIcon, ArrowDownIcon, ArrowUpIcon } from "lucide-react"

const TransactionHistory = () => {
  const { expenses, loading } = useExpenses()
  const [sortBy, setSortBy] = useState("date")
  const [sortOrder, setSortOrder] = useState("desc")

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(field)
      setSortOrder("desc")
    }
  }

  // Sort expenses
  const sortedExpenses = [...expenses].sort((a, b) => {
    if (sortBy === "date") {
      const dateA = new Date(a.date)
      const dateB = new Date(b.date)
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA
    } else if (sortBy === "amount") {
      return sortOrder === "asc" ? a.amount - b.amount : b.amount - a.amount
    } else if (sortBy === "category") {
      return sortOrder === "asc" ? a.category.localeCompare(b.category) : b.category.localeCompare(a.category)
    }
    return 0
  })

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-medium mb-6 text-gray-800 dark:text-white">Transaction History</h3>

      {loading ? (
        <div className="flex justify-center p-8">
          <div className="w-10 h-10 border-4 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : sortedExpenses.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">No transaction history available.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 cursor-pointer" onClick={() => handleSort("date")}>
                  <div className="flex items-center">
                    <span>Date</span>
                    {sortBy === "date" && (
                      <span className="ml-1">
                        {sortOrder === "asc" ? <ArrowUpIcon size={14} /> : <ArrowDownIcon size={14} />}
                      </span>
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 cursor-pointer" onClick={() => handleSort("category")}>
                  <div className="flex items-center">
                    <span>Category</span>
                    {sortBy === "category" && (
                      <span className="ml-1">
                        {sortOrder === "asc" ? <ArrowUpIcon size={14} /> : <ArrowDownIcon size={14} />}
                      </span>
                    )}
                  </div>
                </th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right cursor-pointer" onClick={() => handleSort("amount")}>
                  <div className="flex items-center justify-end">
                    <span>Amount</span>
                    {sortBy === "amount" && (
                      <span className="ml-1">
                        {sortOrder === "asc" ? <ArrowUpIcon size={14} /> : <ArrowDownIcon size={14} />}
                      </span>
                    )}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedExpenses.map((expense) => (
                <tr
                  key={expense._id}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-4 py-3 flex items-center">
                    <CalendarIcon size={14} className="mr-2 text-gray-400" />
                    {new Date(expense.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary dark:bg-primary-dark/20 dark:text-primary-dark">
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-[300px] truncate">{expense.note || "-"}</td>
                  <td className="px-4 py-3 text-right font-medium text-red-600 dark:text-red-400">
                    -${expense.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default TransactionHistory
