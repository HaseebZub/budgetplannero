import Layout from "../../components/common/Layout"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { UsersIcon, DollarSignIcon, TrendingUpIcon, AlertTriangleIcon } from "lucide-react"

const AdminDashboard = () => {
  // Mock data for stats
  const stats = {
    totalUsers: 156,
    activeCommittees: 12,
    totalContributions: 24500,
    pendingApprovals: 5,
  }

  // Mock data for user growth
  const userGrowthData = [
    { month: "Jan", users: 50 },
    { month: "Feb", users: 65 },
    { month: "Mar", users: 78 },
    { month: "Apr", users: 90 },
    { month: "May", users: 110 },
    { month: "Jun", users: 135 },
    { month: "Jul", users: 156 },
  ]

  // Mock data for committee types
  const committeeTypesData = [
    { name: "Weekly", value: 25 },
    { name: "Monthly", value: 45 },
    { name: "Yearly", value: 30 },
  ]

  // Mock data for recent activities
  const recentActivities = [
    { type: "user_joined", user: "John Doe", timestamp: "2023-07-15T10:30:00Z", details: "New user registered" },
    {
      type: "committee_created",
      user: "Jane Smith",
      timestamp: "2023-07-14T15:45:00Z",
      details: 'Created "Monthly Savings" committee',
    },
    {
      type: "contribution",
      user: "Mike Johnson",
      timestamp: "2023-07-14T09:20:00Z",
      details: 'Contributed $200 to "Emergency Fund"',
    },
    {
      type: "winner_selected",
      user: "Sarah Williams",
      timestamp: "2023-07-13T16:10:00Z",
      details: 'Won $1,500 in "Holiday Savings"',
    },
    {
      type: "user_suspended",
      user: "Admin",
      timestamp: "2023-07-12T11:05:00Z",
      details: 'Suspended user "spammer123"',
    },
  ]

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28"]

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <Layout title="Admin Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mr-4">
              <UsersIcon className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</h3>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{stats.totalUsers}</p>
            </div>
          </div>
          <div className="text-xs text-green-600 dark:text-green-400 flex items-center">
            <TrendingUpIcon size={14} className="mr-1" />
            <span>+12% from last month</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-4">
              <UsersIcon className="text-green-600 dark:text-green-400" size={24} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Committees</h3>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{stats.activeCommittees}</p>
            </div>
          </div>
          <div className="text-xs text-green-600 dark:text-green-400 flex items-center">
            <TrendingUpIcon size={14} className="mr-1" />
            <span>+3 from last month</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mr-4">
              <DollarSignIcon className="text-purple-600 dark:text-purple-400" size={24} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Contributions</h3>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">
                ${stats.totalContributions.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="text-xs text-green-600 dark:text-green-400 flex items-center">
            <TrendingUpIcon size={14} className="mr-1" />
            <span>+$3,500 from last month</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center mr-4">
              <AlertTriangleIcon className="text-yellow-600 dark:text-yellow-400" size={24} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Approvals</h3>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{stats.pendingApprovals}</p>
            </div>
          </div>
          <div className="text-xs text-yellow-600 dark:text-yellow-400 flex items-center">
            <span>Requires attention</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md lg:col-span-2">
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">User Growth</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userGrowthData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="users" fill="#4f46e5" name="Total Users" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">Committee Types</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={committeeTypesData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {committeeTypesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">Recent Activities</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3">Activity</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody>
              {recentActivities.map((activity, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        activity.type === "user_joined"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : activity.type === "committee_created"
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                            : activity.type === "contribution"
                              ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400"
                              : activity.type === "winner_selected"
                                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                      }`}
                    >
                      {activity.type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{activity.user}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(activity.timestamp)}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{activity.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}

export default AdminDashboard
