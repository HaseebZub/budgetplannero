"use client"

import { useState } from "react"
import { PlusIcon, DollarSignIcon, CalendarIcon, TagIcon, MessageSquareIcon, AlertCircleIcon } from "lucide-react"
import { useExpenses } from "../../hooks/useExpenses"

const categories = [
  { value: "Food", icon: "🍔" },
  { value: "Transportation", icon: "🚗" },
  { value: "Housing", icon: "🏠" },
  { value: "Entertainment", icon: "🎬" },
  { value: "Shopping", icon: "🛍️" },
  { value: "Utilities", icon: "💡" },
  { value: "Healthcare", icon: "🏥" },
  { value: "Education", icon: "📚" },
  { value: "Other", icon: "📌" },
]

const ExpenseForm = () => {
  const { addExpense } = useExpenses()
  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    date: new Date().toISOString().split("T")[0],
    note: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    // Clear error when user starts typing
    if (error) setError("")
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSuccess(false)

    if (!formData.amount || !formData.category) {
      setError("Amount and category are required")
      return
    }

    try {
      setLoading(true)
      await addExpense({
        ...formData,
        amount: Number.parseFloat(formData.amount),
      })

      // Reset form
      setFormData({
        amount: "",
        category: "",
        date: new Date().toISOString().split("T")[0],
        note: "",
      })
      setError("")
      setSuccess(true)

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess(false)
      }, 3000)
    } catch (err) {
      setError("Failed to add expense")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card p-5 transition-all hover:translate-y-[-2px]">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
          <span className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-white mr-2">
            <PlusIcon size={16} />
          </span>
          Add New Expense
        </h3>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm flex items-start">
          <AlertCircleIcon size={16} className="mr-2 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-lg text-sm flex items-start animate-fadeIn">
          <PlusIcon size={16} className="mr-2 flex-shrink-0 mt-0.5" />
          <span>Expense added successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSignIcon size={16} className="text-gray-400 dark:text-gray-500" />
              </div>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                className="input pl-10"
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <TagIcon size={16} className="text-gray-400 dark:text-gray-500" />
              </div>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="input pl-10 appearance-none"
              >
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.icon} {category.value}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <CalendarIcon size={16} className="text-gray-400 dark:text-gray-500" />
              </div>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="input pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Note (Optional)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MessageSquareIcon size={16} className="text-gray-400 dark:text-gray-500" />
              </div>
              <input
                type="text"
                name="note"
                value={formData.note}
                onChange={handleChange}
                className="input pl-10"
                placeholder="Add a note"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full py-2.5 mt-2 transition-all duration-200 transform hover:translate-y-[-2px] disabled:opacity-70 disabled:hover:translate-y-0"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin mr-2"></div>
              Adding...
            </>
          ) : (
            <>
              <PlusIcon size={18} className="mr-2" />
              Add Expense
            </>
          )}
        </button>
      </form>
    </div>
  )
}

export default ExpenseForm
