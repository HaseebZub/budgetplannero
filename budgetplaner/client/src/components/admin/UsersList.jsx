import { useState, useEffect } from "react"
import { useUsers } from "../../hooks/useUsers"
import { SearchIcon, UserXIcon, UserCheckIcon, EyeIcon, FilterIcon } from "lucide-react"
import { useNavigate, useLocation } from "react-router-dom"

const UsersList = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { users, updateUserStatus, loading } = useUsers()

  // Parse search parameters from URL
  const getSearchParams = () => {
    const searchParams = new URLSearchParams(location.search)
    return {
      search: searchParams.get("search") || "",
      role: searchParams.get("role") || "all",
      status: searchParams.get("status") || "all",
      sortBy: searchParams.get("sortBy") || "name"
    }
  }

  // Initialize filters from URL parameters
  const [filters, setFilters] = useState(getSearchParams())
  const [showFilters, setShowFilters] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search)

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.search) params.set("search", filters.search)
    if (filters.role !== "all") params.set("role", filters.role)
    if (filters.status !== "all") params.set("status", filters.status)
    if (filters.sortBy !== "name") params.set("sortBy", filters.sortBy)

    const queryString = params.toString()
    const url = queryString ? `?${queryString}` : location.pathname

    // Update URL without refreshing the page using React Router's navigate
    navigate(url, { replace: true })
  }, [filters, navigate, location.pathname])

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
      role: "all",
      status: "all",
      sortBy: "name"
    })
  }

  // Apply filters and sorting
  const filteredUsers = users.filter((user) => {
    // Filter by search term
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase()
      const matchesName = user.name.toLowerCase().includes(searchLower)
      const matchesEmail = user.email.toLowerCase().includes(searchLower)

      if (!matchesName && !matchesEmail) {
        return false
      }
    }

    // Filter by role
    if (filters.role !== "all" && user.role !== filters.role) {
      return false
    }

    // Filter by status
    if (filters.status !== "all" && user.status !== filters.status) {
      return false
    }

    return true
  }).sort((a, b) => {
    // Sort users based on selected sort option
    switch (filters.sortBy) {
      case "name":
        return a.name.localeCompare(b.name)
      case "email":
        return a.email.localeCompare(b.email)
      case "newest":
        return new Date(b.createdAt) - new Date(a.createdAt)
      case "oldest":
        return new Date(a.createdAt) - new Date(b.createdAt)
      default:
        return 0
    }
  })

  const handleStatusChange = async (userId, status) => {
    if (window.confirm(`Are you sure you want to ${status} this user?`)) {
      await updateUserStatus(userId, status)
    }
  }

  const handleViewUser = (user) => {
    setSelectedUser(user)
  }

  const closeUserDetails = () => {
    setSelectedUser(null)
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h3 className="text-lg font-medium text-gray-800 dark:text-white">Manage Users</h3>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full md:w-64">
              <SearchIcon size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search users..."
                className="pl-10 p-2 w-full border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primary-dark"
            >
              <FilterIcon size={16} className="mr-1" />
              {showFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                <select
                  name="role"
                  value={filters.role}
                  onChange={handleFilterChange}
                  className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                >
                  <option value="all">All Roles</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="banned">Banned</option>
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
                  <option value="name">Name</option>
                  <option value="email">Email</option>
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                onClick={resetFilters}
                className="text-xs text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primary-dark"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center p-8">
          <div className="w-10 h-10 border-4 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">No users found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user._id}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-4 py-3 flex items-center">
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center mr-3">
                      {user.name.charAt(0)}
                    </div>
                    <span className="font-medium text-gray-800 dark:text-white">{user.name}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{user.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === "admin"
                          ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400"
                          : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.status === "active"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : user.status === "suspended"
                            ? "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400"
                            : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleViewUser(user)}
                        className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                        title="View Details"
                      >
                        <EyeIcon size={16} />
                      </button>

                      {user.status === "active" ? (
                        <button
                          onClick={() => handleStatusChange(user._id, "suspend")}
                          className="p-1 text-orange-600 hover:text-orange-800 dark:text-orange-400 dark:hover:text-orange-300"
                          title="Suspend User"
                        >
                          <UserXIcon size={16} />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStatusChange(user._id, "activate")}
                          className="p-1 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                          title="Activate User"
                        >
                          <UserCheckIcon size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg w-full max-w-md mx-4 p-6">
            <h3 className="text-xl font-medium mb-4 text-gray-800 dark:text-white">User Details</h3>

            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Name</h4>
                <p className="text-gray-800 dark:text-white">{selectedUser.name}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</h4>
                <p className="text-gray-800 dark:text-white">{selectedUser.email}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Role</h4>
                <p className="text-gray-800 dark:text-white">{selectedUser.role}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</h4>
                <p className="text-gray-800 dark:text-white">{selectedUser.status}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Joined</h4>
                <p className="text-gray-800 dark:text-white">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Login</h4>
                <p className="text-gray-800 dark:text-white">
                  {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleString() : "Never"}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={closeUserDetails}
                className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-md transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UsersList
