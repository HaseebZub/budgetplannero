import { useState, useEffect } from "react"
import { SearchIcon, FilterIcon, DownloadIcon, RotateCw } from "lucide-react"
import api from "../../utils/api"

const ActivityLogs = () => {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filter, setFilter] = useState("all")
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  })

  useEffect(() => {
    fetchLogs()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Update URL with current filters
  useEffect(() => {
    const params = new URLSearchParams()
    if (filter !== "all") params.set("action", filter)
    if (dateRange.startDate) params.set("startDate", dateRange.startDate)
    if (dateRange.endDate) params.set("endDate", dateRange.endDate)
    if (searchTerm) params.set("search", searchTerm)

    const queryString = params.toString()
    const url = queryString ? `?${queryString}` : window.location.pathname

    // Update URL without refreshing the page
    window.history.pushState({}, "", url)
  }, [filter, dateRange, searchTerm])

  // Initialize filters from URL parameters on component mount
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search)
    const actionParam = searchParams.get("action")
    const startDateParam = searchParams.get("startDate")
    const endDateParam = searchParams.get("endDate")
    const searchParam = searchParams.get("search")

    if (actionParam) setFilter(actionParam)
    if (startDateParam || endDateParam) {
      setDateRange({
        startDate: startDateParam || "",
        endDate: endDateParam || ""
      })
    }
    if (searchParam) setSearchTerm(searchParam)

    // Fetch logs with initial URL parameters
    fetchLogs(actionParam, {
      startDate: startDateParam || "",
      endDate: endDateParam || ""
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchLogs = async (actionFilter = filter, dateFilters = dateRange) => {
    try {
      setLoading(true)
      setError(null)

      // Build query parameters
      const params = new URLSearchParams()
      if (actionFilter !== "all") {
        params.append("action", actionFilter)
      }
      if (dateFilters.startDate) {
        params.append("startDate", dateFilters.startDate)
      }
      if (dateFilters.endDate) {
        params.append("endDate", dateFilters.endDate)
      }

      const response = await api.get(`/admin/activity-logs?${params.toString()}`)
      setLogs(response.data)
    } catch (err) {
      setError("Failed to load activity logs")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async (format = 'csv') => {
    try {
      setLoading(true)

      // Build query parameters
      const params = new URLSearchParams()
      if (filter !== "all") {
        params.append("action", filter)
      }
      if (dateRange.startDate) {
        params.append("startDate", dateRange.startDate)
      }
      if (dateRange.endDate) {
        params.append("endDate", dateRange.endDate)
      }

      // Add format parameter
      params.append("format", format)

      // Make a direct API call with authentication
      const response = await api.get(`/admin/reports/activity/export?${params.toString()}`, {
        responseType: 'blob', // Important for handling binary data
      })

      // Create a blob URL and trigger download
      const blob = new Blob([response.data], {
        type: format === 'csv' ? 'text/csv' : 'application/pdf'
      })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `activity_logs_${new Date().toISOString().split('T')[0]}.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      setLoading(false)
    } catch (err) {
      setLoading(false)
      setError("Failed to export logs")
      console.error(err)
    }
  }

  const handleDateChange = (e) => {
    const { name, value } = e.target
    setDateRange((prev) => ({ ...prev, [name]: value }))
  }

  const handleFilterChange = (e) => {
    setFilter(e.target.value)
  }

  // Debounce search input
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  const filteredLogs = logs.filter((log) => {
    // If there's a search term, check if it matches user name, action, or IP
    if (debouncedSearch) {
      const userName = log.user?.name || ""
      const userEmail = log.user?.email || ""
      const action = log.action || ""
      const ip = log.ip || ""
      const searchLower = debouncedSearch.toLowerCase()

      // Check if any field contains the search term
      const matchesName = userName.toLowerCase().includes(searchLower)
      const matchesEmail = userEmail.toLowerCase().includes(searchLower)
      const matchesAction = action.toLowerCase().includes(searchLower)
      const matchesIp = ip.toLowerCase().includes(searchLower)

      if (!matchesName && !matchesEmail && !matchesAction && !matchesIp) {
        return false
      }
    }

    return true
  })

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  const formatAction = (action) => {
    return action.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h3 className="text-lg font-medium text-gray-800 dark:text-white">Activity Logs</h3>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <SearchIcon size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search logs by user, action, or IP..."
                className="pl-10 p-2 w-full md:w-64 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            <div className="flex items-center space-x-2">
              <FilterIcon size={18} className="text-gray-400" />
              <select
                value={filter}
                onChange={handleFilterChange}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="all">All Actions</option>
                <option value="user_login">User Login</option>
                <option value="user_register">User Register</option>
                <option value="committee_create">Committee Create</option>
                <option value="committee_join">Committee Join</option>
                <option value="committee_message">Committee Message</option>
                <option value="admin_action">Admin Action</option>
              </select>
            </div>

            <button
              onClick={fetchLogs}
              className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
              title="Refresh"
            >
              <RotateCw size={20} />
            </button>

            <div className="flex space-x-2">
              <button
                onClick={() => handleExport('pdf')}
                disabled={loading}
                className="flex items-center px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-t-white rounded-full animate-spin mr-2"></div>
                    Exporting...
                  </>
                ) : (
                  <>
                    <DownloadIcon size={16} className="mr-1" />
                    Export PDF
                  </>
                )}
              </button>
              <button
                onClick={() => handleExport('csv')}
                disabled={loading}
                className="flex items-center px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-t-white rounded-full animate-spin mr-2"></div>
                    Exporting...
                  </>
                ) : (
                  <>
                    <DownloadIcon size={16} className="mr-1" />
                    Export CSV
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-4">
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Start Date</label>
            <input
              type="date"
              name="startDate"
              value={dateRange.startDate}
              onChange={handleDateChange}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">End Date</label>
            <input
              type="date"
              name="endDate"
              value={dateRange.endDate}
              onChange={handleDateChange}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="self-end">
            <button
              onClick={fetchLogs}
              className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-md transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-8">
          <div className="w-10 h-10 border-4 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="p-8 text-center text-red-500">{error}</div>
      ) : filteredLogs.length === 0 ? (
        <div className="p-8 text-center text-gray-500 dark:text-gray-400">No activity logs found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr
                  key={log._id}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(log.timestamp)}</td>
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                    {log.user ? log.user.name : "System"}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatAction(log.action)}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{log.ip || "N/A"}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {log.details ? (
                      <details>
                        <summary className="cursor-pointer text-primary">View Details</summary>
                        <pre className="mt-2 p-2 bg-gray-100 dark:bg-gray-900 rounded text-xs overflow-auto">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </details>
                    ) : (
                      "No details"
                    )}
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

export default ActivityLogs
