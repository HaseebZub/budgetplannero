import { useState } from "react"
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
import { DownloadIcon, FilterIcon } from "lucide-react"
import api from "../../utils/api"

const Reports = () => {
  const [timeRange, setTimeRange] = useState("month")

  // Mock data for expense categories
  const expenseCategoriesData = [
    { name: "Food", value: 35 },
    { name: "Transportation", value: 20 },
    { name: "Housing", value: 25 },
    { name: "Entertainment", value: 10 },
    { name: "Others", value: 10 },
  ]

  // Mock data for monthly contributions
  const monthlyContributionsData = [
    { month: "Jan", amount: 1200 },
    { month: "Feb", amount: 1500 },
    { month: "Mar", amount: 1800 },
    { month: "Apr", amount: 2200 },
    { month: "May", amount: 2500 },
    { month: "Jun", amount: 3000 },
    { month: "Jul", amount: 3500 },
  ]

  // Mock data for user activity
  const userActivityData = [
    { month: "Jan", active: 40, new: 10 },
    { month: "Feb", active: 45, new: 8 },
    { month: "Mar", active: 50, new: 12 },
    { month: "Apr", active: 60, new: 15 },
    { month: "May", active: 70, new: 20 },
    { month: "Jun", active: 85, new: 25 },
    { month: "Jul", active: 100, new: 30 },
  ]

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"]

  const [exportLoading, setExportLoading] = useState(false);

  const handleExport = async (format) => {
    try {
      setExportLoading(true);

      // Determine which data to export based on the current view
      let endpoint = '';
      if (timeRange === 'users') {
        endpoint = '/admin/reports/users/export';
      } else {
        endpoint = '/admin/reports/committees/export';
      }

      // Add format parameter
      const params = new URLSearchParams();
      params.append("format", format);

      // Make a direct API call with authentication
      const response = await api.get(`${endpoint}?${params.toString()}`, {
        responseType: 'blob', // Important for handling binary data
      });

      // Create a blob URL and trigger download
      const blob = new Blob([response.data], {
        type: format === 'csv' ? 'text/csv' : 'application/pdf'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${timeRange}_report_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setExportLoading(false);
    } catch (err) {
      setExportLoading(false);
      console.error('Export failed:', err);
      alert('Export failed. Please try again.');
    }
  }

  return (
    <Layout title="Reports">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <FilterIcon size={16} className="text-gray-500 dark:text-gray-400" />
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="quarter">Last Quarter</option>
            <option value="year">Last Year</option>
            <option value="all">All Time</option>
          </select>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => handleExport("pdf")}
            disabled={exportLoading}
            className="flex items-center px-3 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors disabled:opacity-50"
          >
            {exportLoading ? (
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
            onClick={() => handleExport("csv")}
            disabled={exportLoading}
            className="flex items-center px-3 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors disabled:opacity-50"
          >
            {exportLoading ? (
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">Expense Categories</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseCategoriesData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {expenseCategoriesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">Monthly Contributions</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyContributionsData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value}`, "Amount"]} />
                <Legend />
                <Bar dataKey="amount" fill="#4f46e5" name="Contribution Amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">User Activity</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={userActivityData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="active" fill="#4f46e5" name="Active Users" />
              <Bar dataKey="new" fill="#10b981" name="New Users" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">System Summary</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">User Statistics</h4>
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="py-2 text-gray-600 dark:text-gray-400">Total Users</td>
                  <td className="py-2 text-right font-medium text-gray-800 dark:text-white">156</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="py-2 text-gray-600 dark:text-gray-400">Active Users</td>
                  <td className="py-2 text-right font-medium text-gray-800 dark:text-white">120</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="py-2 text-gray-600 dark:text-gray-400">New Users (This Month)</td>
                  <td className="py-2 text-right font-medium text-gray-800 dark:text-white">30</td>
                </tr>
                <tr>
                  <td className="py-2 text-gray-600 dark:text-gray-400">Suspended Users</td>
                  <td className="py-2 text-right font-medium text-gray-800 dark:text-white">5</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Committee Statistics</h4>
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="py-2 text-gray-600 dark:text-gray-400">Total Committees</td>
                  <td className="py-2 text-right font-medium text-gray-800 dark:text-white">25</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="py-2 text-gray-600 dark:text-gray-400">Active Committees</td>
                  <td className="py-2 text-right font-medium text-gray-800 dark:text-white">12</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="py-2 text-gray-600 dark:text-gray-400">Completed Committees</td>
                  <td className="py-2 text-right font-medium text-gray-800 dark:text-white">8</td>
                </tr>
                <tr>
                  <td className="py-2 text-gray-600 dark:text-gray-400">Total Contributions</td>
                  <td className="py-2 text-right font-medium text-gray-800 dark:text-white">$24,500</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Reports
