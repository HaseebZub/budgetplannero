import { useState, useEffect } from "react"
import { useExpenses } from "../../hooks/useExpenses"
import {
  Edit2Icon,
  TrashIcon,
  FilterIcon,
  SearchIcon,
  SlidersIcon,
  XIcon,
  CalendarIcon,
  TagIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  InfoIcon
} from "lucide-react"
import ExpenseEditModal from "./ExpenseEditModal"
import ConfirmationModal from "../common/ConfirmationModal"
// Using window.location instead of Next.js navigation

const ExpenseList = () => {
  const { expenses, deleteExpense, loading } = useExpenses()

  // Get URL search params
  const getURLParams = () => {
    const urlSearchParams = new URLSearchParams(window.location.search);
    return {
      category: urlSearchParams.get("category") || "",
      startDate: urlSearchParams.get("startDate") || "",
      endDate: urlSearchParams.get("endDate") || "",
      search: urlSearchParams.get("search") || "",
    };
  };

  // Initialize filters from URL parameters
  const [filters, setFilters] = useState(getURLParams())
  const [showFilters, setShowFilters] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search)
  const [deleteConfirmation, setDeleteConfirmation] = useState({ isOpen: false, expenseId: null })
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' })

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.category) params.set("category", filters.category)
    if (filters.startDate) params.set("startDate", filters.startDate)
    if (filters.endDate) params.set("endDate", filters.endDate)
    if (filters.search) params.set("search", filters.search)

    const queryString = params.toString()
    const url = queryString ? `?${queryString}` : window.location.pathname

    // Update URL without refreshing the page
    window.history.pushState({}, "", url)
  }, [filters])

  // Debounce search input to avoid excessive filtering
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search)
    }, 300)

    return () => clearTimeout(timer)
  }, [filters.search])

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const resetFilters = () => {
    setFilters({
      category: "",
      startDate: "",
      endDate: "",
      search: "",
    })
  }

  // Sort function
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Filter and sort expenses
  const filteredExpenses = expenses.filter((expense) => {
    // Filter by search term
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase()
      const matchesCategory = expense.category.toLowerCase().includes(searchLower)
      const matchesNote = expense.note && expense.note.toLowerCase().includes(searchLower)
      const matchesAmount = expense.amount.toString().includes(searchLower)

      if (!matchesCategory && !matchesNote && !matchesAmount) {
        return false
      }
    }

    // Filter by category
    if (filters.category && expense.category !== filters.category) {
      return false
    }

    // Filter by date range
    if (filters.startDate && new Date(expense.date) < new Date(filters.startDate)) {
      return false
    }

    if (filters.endDate && new Date(expense.date) > new Date(filters.endDate)) {
      return false
    }

    return true
  }).sort((a, b) => {
    if (sortConfig.key === 'date') {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return sortConfig.direction === 'asc' ? dateA - dateB : dateB - dateA;
    }

    if (sortConfig.key === 'amount') {
      return sortConfig.direction === 'asc' ? a.amount - b.amount : b.amount - a.amount;
    }

    if (sortConfig.key === 'category') {
      return sortConfig.direction === 'asc'
        ? a.category.localeCompare(b.category)
        : b.category.localeCompare(a.category);
    }

    return 0;
  })

  const handleEdit = (expense) => {
    setEditingExpense(expense)
  }

  const handleDeleteClick = (id) => {
    setDeleteConfirmation({ isOpen: true, expenseId: id })
  }

  const confirmDelete = async () => {
    if (deleteConfirmation.expenseId) {
      await deleteExpense(deleteConfirmation.expenseId)
      setDeleteConfirmation({ isOpen: false, expenseId: null })
    }
  }

  const cancelDelete = () => {
    setDeleteConfirmation({ isOpen: false, expenseId: null })
  }

  const categories = [...new Set(expenses.map((expense) => expense.category))]

  // Get category icon
  const getCategoryIcon = (category) => {
    const categoryMap = {
      "Food": "🍔",
      "Transportation": "🚗",
      "Housing": "🏠",
      "Entertainment": "🎬",
      "Shopping": "🛍️",
      "Utilities": "💡",
      "Healthcare": "🏥",
      "Education": "📚",
      "Other": "📌"
    };

    return categoryMap[category] || "📌";
  };

  // Get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === 'asc'
        ? <ArrowUpIcon size={14} className="ml-1 text-primary" />
        : <ArrowDownIcon size={14} className="ml-1 text-primary" />;
    }
    return null;
  };

  return (
    <div className="card p-5 transition-all hover:translate-y-[-2px]">
      <div className="flex flex-col md:flex-row justify-between items-center mb-5 gap-3">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
          <span className="w-8 h-8 rounded-full bg-gradient-secondary flex items-center justify-center text-white mr-2">
            <SlidersIcon size={16} />
          </span>
          Expense History
        </h3>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Live Search Input */}
          <div className="relative w-full md:w-64">
            <SearchIcon size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search expenses..."
              className="input pl-10 py-2 text-sm"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn btn-outline py-2 px-3 text-sm flex items-center"
          >
            <FilterIcon size={16} className="mr-1" />
            {showFilters ? "Hide Filters" : "Filters"}
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mb-5 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 animate-fadeIn">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
              <FilterIcon size={14} className="mr-1.5" />
              Filter Expenses
            </h4>
            <button
              onClick={() => setShowFilters(false)}
              className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
            >
              <XIcon size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">Category</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <TagIcon size={14} className="text-gray-400 dark:text-gray-500" />
                </div>
                <select
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                  className="input pl-9 py-2 text-sm appearance-none"
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {getCategoryIcon(category)} {category}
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
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">From Date</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <CalendarIcon size={14} className="text-gray-400 dark:text-gray-500" />
                </div>
                <input
                  type="date"
                  name="startDate"
                  value={filters.startDate}
                  onChange={handleFilterChange}
                  className="input pl-9 py-2 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">To Date</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <CalendarIcon size={14} className="text-gray-400 dark:text-gray-500" />
                </div>
                <input
                  type="date"
                  name="endDate"
                  value={filters.endDate}
                  onChange={handleFilterChange}
                  className="input pl-9 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={resetFilters}
              className="btn btn-ghost text-xs py-1 px-2 text-primary hover:bg-primary/5"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      )}

      {/* Stats summary */}
      {filteredExpenses.length > 0 && (
        <div className="mb-5 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Expenses</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              ${filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0).toFixed(2)}
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Transactions</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {filteredExpenses.length}
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Highest Expense</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              ${Math.max(...filteredExpenses.map(exp => exp.amount)).toFixed(2)}
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Average Expense</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              ${(filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0) / filteredExpenses.length).toFixed(2)}
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center p-12">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="text-center py-12 px-4">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full mx-auto flex items-center justify-center mb-4">
            <InfoIcon size={24} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-2">No expenses found</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            Try adjusting your search or filter criteria, or add your first expense using the form above.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm text-left">
            <thead className="text-xs font-medium text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-4 py-3 cursor-pointer" onClick={() => requestSort('date')}>
                  <div className="flex items-center">
                    Date {getSortIcon('date')}
                  </div>
                </th>
                <th className="px-4 py-3 cursor-pointer" onClick={() => requestSort('category')}>
                  <div className="flex items-center">
                    Category {getSortIcon('category')}
                  </div>
                </th>
                <th className="px-4 py-3">Note</th>
                <th className="px-4 py-3 text-right cursor-pointer" onClick={() => requestSort('amount')}>
                  <div className="flex items-center justify-end">
                    Amount {getSortIcon('amount')}
                  </div>
                </th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredExpenses.map((expense) => (
                <tr
                  key={expense._id}
                  className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    {new Date(expense.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary dark:bg-primary-dark/20 dark:text-primary-light">
                      {getCategoryIcon(expense.category)} {expense.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-[200px] truncate">
                    {expense.note ||
                      <span className="text-gray-400 dark:text-gray-500 italic">No note</span>
                    }
                  </td>
                  <td className="px-4 py-3 text-right font-medium whitespace-nowrap">
                    ${expense.amount.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end space-x-1">
                      <button
                        onClick={() => handleEdit(expense)}
                        className="p-1.5 rounded-md text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/20"
                        title="Edit expense"
                      >
                        <Edit2Icon size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(expense._id)}
                        className="p-1.5 rounded-md text-red-600 hover:text-red-800 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20"
                        title="Delete expense"
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingExpense && <ExpenseEditModal expense={editingExpense} onClose={() => setEditingExpense(null)} />}

      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={cancelDelete}
        title="Delete Expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
        onConfirm={confirmDelete}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default ExpenseList
