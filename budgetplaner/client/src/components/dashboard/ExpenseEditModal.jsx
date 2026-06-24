"use client"

import { useState } from "react"
import { useExpenses } from "../../hooks/useExpenses"
import FormModal from "../common/FormModal"

const categories = [
  "Food",
  "Transportation",
  "Housing",
  "Entertainment",
  "Shopping",
  "Utilities",
  "Healthcare",
  "Education",
  "Other",
]

const ExpenseEditModal = ({ expense, onClose }) => {
  const { updateExpense } = useExpenses()
  const [formData, setFormData] = useState({
    amount: expense.amount,
    category: expense.category,
    date: new Date(expense.date).toISOString().split("T")[0],
    note: expense.note || "",
  })
  const [error, setError] = useState("")

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.amount || !formData.category) {
      setError("Amount and category are required")
      return
    }

    try {
      await updateExpense(expense._id, {
        ...formData,
        amount: Number.parseFloat(formData.amount),
      })
      onClose()
    } catch (err) {
      setError("Failed to update expense")
    }
  }

  return (
    <FormModal
      isOpen={true}
      onClose={onClose}
      title="Edit Expense"
      onSubmit={handleSubmit}
      error={error}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount</label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="0.00"
            step="0.01"
            min="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">Select Category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Note (Optional)
          </label>
          <input
            type="text"
            name="note"
            value={formData.note}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Add a note"
          />
        </div>
      </div>
    </FormModal>
  )
}

export default ExpenseEditModal
