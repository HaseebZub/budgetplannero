import { useState, useEffect } from "react"
import Layout from "../../components/common/Layout"
import { useCommittees } from "../../hooks/useCommittees"
import { SearchIcon, FilterIcon, CheckIcon, XIcon, SlidersIcon } from "lucide-react"
// Using window.location instead of Next.js navigation

const AdminCommittees = () => {
  const { committees, loading } = useCommittees()

  // Get URL search params
  const getURLParams = () => {
    const urlSearchParams = new URLSearchParams(window.location.search);
    return {
      search: urlSearchParams.get("search") || "",
      status: urlSearchParams.get("status") || "all",
      type: urlSearchParams.get("type") || "all",
      sortBy: urlSearchParams.get("sortBy") || "newest"
    };
  };

  // Initialize filters from URL parameters
  const [filters, setFilters] = useState(getURLParams())
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search)

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.search) params.set("search", filters.search)
    if (filters.status !== "all") params.set("status", filters.status)
    if (filters.type !== "all") params.set("type", filters.type)
    if (filters.sortBy !== "newest") params.set("sortBy", filters.sortBy)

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
      search: "",
      status: "all",
      type: "all",
      sortBy: "newest"
    })
  }

  // Get unique committee types for filter dropdown
  const committeeTypes = [...new Set(committees.map(committee => committee.type))]

  const filteredCommittees = committees.filter((committee) => {
    // Filter by search term
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase()
      const matchesName = committee.name.toLowerCase().includes(searchLower)
      const matchesCreator = committee.creator &&
                            committee.creator.name &&
                            committee.creator.name.toLowerCase().includes(searchLower)

      if (!matchesName && !matchesCreator) {
        return false
      }
    }

    // Filter by status
    if (filters.status !== "all" && committee.status !== filters.status) {
      return false
    }

    // Filter by type
    if (filters.type !== "all" && committee.type !== filters.type) {
      return false
    }

    return true
  }).sort((a, b) => {
    // Sort committees based on selected sort option
    switch (filters.sortBy) {
      case "newest":
        return new Date(b.createdAt) - new Date(a.createdAt)
      case "oldest":
        return new Date(a.createdAt) - new Date(b.createdAt)
      case "name":
        return a.name.localeCompare(b.name)
      case "amount-high":
        return b.amount - a.amount
      case "amount-low":
        return a.amount - b.amount
      default:
        return 0
    }
  })

  const handleApprove = (id) => {
    // Implement committee approval logic
    console.log("Approve committee", id)
  }

  const handleReject = (id) => {
    // Implement committee rejection logic
    console.log("Reject committee", id)
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString()
  }

  return (
    <Layout title="Committee Management">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <div className="relative w-full md:w-64">
                <SearchIcon size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  placeholder="Search committees..."
                  className="pl-10 p-2 w-full border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div className="flex items-center space-x-2">
                <FilterIcon size={16} className="text-gray-500 dark:text-gray-400" />
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  className="p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primary-dark"
              >
                <SlidersIcon size={16} className="mr-1" />
                {showAdvancedFilters ? "Hide Advanced" : "Advanced Filters"}
              </button>
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Committee Type</label>
                  <select
                    name="type"
                    value={filters.type}
                    onChange={handleFilterChange}
                    className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                  >
                    <option value="all">All Types</option>
                    {committeeTypes.map((type) => (
                      <option key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Sort By</label>
                  <select
                    name="sortBy"
                    value={filters.sortBy}
                    onChange={handleFilterChange}
                    className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name">Name</option>
                    <option value="amount-high">Amount (High to Low)</option>
                    <option value="amount-low">Amount (Low to High)</option>
                  </select>
                </div>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  onClick={resetFilters}
                  className="text-xs text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primary-dark"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="w-10 h-10 border-4 border-t-primary rounded-full animate-spin"></div>
          </div>
        ) : filteredCommittees.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">No committees found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Members</th>
                  <th className="px-4 py-3">Start Date</th>
                  <th className="px-4 py-3">End Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCommittees.map((committee) => (
                  <tr
                    key={committee._id}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{committee.name}</td>
                    <td className="px-4 py-3 capitalize text-gray-600 dark:text-gray-400">{committee.type}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">${committee.amount.toFixed(2)}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{committee.members.length}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(committee.startDate)}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(committee.endDate)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          committee.status === "active"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : committee.status === "completed"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                        }`}
                      >
                        {committee.status.charAt(0).toUpperCase() + committee.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end space-x-2">
                        {committee.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleApprove(committee._id)}
                              className="p-1 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                              title="Approve Committee"
                            >
                              <CheckIcon size={16} />
                            </button>
                            <button
                              onClick={() => handleReject(committee._id)}
                              className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                              title="Reject Committee"
                            >
                              <XIcon size={16} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => (window.location.href = `/committees/${committee._id}`)}
                          className="text-xs text-primary hover:text-primary-dark"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default AdminCommittees
