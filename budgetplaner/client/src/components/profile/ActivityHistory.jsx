"use client"

import { useState } from "react"
import { useActivityLogs } from "../../hooks/useActivityLogs"
import {
  DownloadIcon,
  FilterIcon,
  RefreshCwIcon,
  SearchIcon,
  CalendarIcon
} from "lucide-react"

const ActivityHistory = () => {
  const {
    logs,
    loading,
    error,
    filter,
    setFilter,
    dateRange,
    setDateRange,
    fetchLogs,
    exportLogs
  } = useActivityLogs()

  const [searchTerm, setSearchTerm] = useState("")
  const [showFilters, setShowFilters] = useState(false)

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  // Format action for display
  const formatAction = (action) => {
    return action
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  // Filter logs based on search term
  const filteredLogs = logs.filter((log) => {
    const searchTermLower = searchTerm.toLowerCase()
    return (
      log.action.toLowerCase().includes(searchTermLower) ||
      (log.ip && log.ip.toLowerCase().includes(searchTermLower)) ||
      (log.details && JSON.stringify(log.details).toLowerCase().includes(searchTermLower))
    )
  })

  // Handle filter change
  const handleFilterChange = (e) => {
    setFilter(e.target.value)
  }

  // Handle date range change
  const handleDateChange = (e) => {
    const { name, value } = e.target
    setDateRange((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Handle apply filters
  const handleApplyFilters = () => {
    fetchLogs(filter, dateRange)
  }

  // Handle export
  const handleExport = async (format = 'csv') => {
    try {
      await exportLogs(format)
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 sm:mb-0">Activity History</h2>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center px-3 py-2 text-sm font-medium rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            <FilterIcon size={16} className="mr-1" />
            Filters
          </button>

          <div className="flex space-x-2">
            <button
              onClick={() => handleExport('pdf')}
              disabled={loading}
              className="flex items-center px-3 py-2 text-sm font-medium rounded-md bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800/30 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-t-red-700 dark:border-t-red-300 rounded-full animate-spin mr-2"></div>
                  Exporting...
                </>
              ) : (
                <>
                  <DownloadIcon size={16} className="mr-1" />
                  PDF
                </>
              )}
            </button>
            <button
              onClick={() => handleExport('csv')}
              disabled={loading}
              className="flex items-center px-3 py-2 text-sm font-medium rounded-md bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800/30 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-t-green-700 dark:border-t-green-300 rounded-full animate-spin mr-2"></div>
                  Exporting...
                </>
              ) : (
                <>
                  <DownloadIcon size={16} className="mr-1" />
                  CSV
                </>
              )}
            </button>
          </div>

          <button
            onClick={() => fetchLogs()}
            className="flex items-center px-3 py-2 text-sm font-medium rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            <RefreshCwIcon size={16} className="mr-1" />
            Refresh
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="filter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Action Type
              </label>
              <select
                id="filter"
                value={filter}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-gray-800 dark:text-white"
              >
                <option value="all">All Actions</option>
                <option value="user_login">Login</option>
                <option value="user_logout">Logout</option>
                <option value="user_register">Registration</option>
                <option value="profile_update">Profile Update</option>
                <option value="expense_add">Add Expense</option>
                <option value="expense_update">Update Expense</option>
                <option value="expense_delete">Delete Expense</option>
                <option value="committee_join">Join Committee</option>
                <option value="committee_create">Create Committee</option>
                <option value="committee_contribute">Committee Contribution</option>
                <option value="file_upload">File Upload</option>
                <option value="file_download">File Download</option>
              </select>
            </div>

            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <CalendarIcon size={14} className="inline mr-1" />
                Start Date
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={dateRange.startDate || ""}
                onChange={handleDateChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-gray-800 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <CalendarIcon size={14} className="inline mr-1" />
                End Date
              </label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={dateRange.endDate || ""}
                onChange={handleDateChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleApplyFilters}
              className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      <div className="mb-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search activity logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-10 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-gray-800 dark:text-white"
          />
          <SearchIcon size={18} className="absolute left-3 top-2.5 text-gray-400" />
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Date & Time
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Action
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                IP Address
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Details
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {loading ? (
              <tr>
                <td colSpan="4" className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">
                  No activity logs found
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr
                  key={log._id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {formatDate(log.timestamp)}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">
                    {formatAction(log.action)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {log.ip || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {log.details ? (
                      <details>
                        <summary className="cursor-pointer text-primary">View Details</summary>
                        <pre className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs overflow-x-auto">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </details>
                    ) : (
                      "N/A"
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ActivityHistory
