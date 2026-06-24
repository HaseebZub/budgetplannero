"use client"

import { useState } from "react"
import { useExpenses } from "../../hooks/useExpenses"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
  AreaChart,
  Area
} from "recharts"
import { PieChartIcon, BarChart2Icon, LineChartIcon, TrendingUpIcon } from "lucide-react"

// Modern color palette
const COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#8b5cf6", // violet
  "#f59e0b", // amber
  "#ef4444", // red
  "#06b6d4", // cyan
  "#ec4899", // pink
  "#84cc16", // lime
  "#6366f1"  // indigo
]

const ExpenseChart = () => {
  const { expenses } = useExpenses()
  const [chartType, setChartType] = useState("pie")
  const [timeRange, setTimeRange] = useState("all")

  // Filter expenses by time range
  const filteredExpenses = expenses.filter(expense => {
    if (timeRange === "all") return true;

    const expenseDate = new Date(expense.date);
    const today = new Date();

    if (timeRange === "month") {
      return expenseDate.getMonth() === today.getMonth() &&
             expenseDate.getFullYear() === today.getFullYear();
    }

    if (timeRange === "week") {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(today.getDate() - 7);
      return expenseDate >= oneWeekAgo;
    }

    if (timeRange === "year") {
      return expenseDate.getFullYear() === today.getFullYear();
    }

    return true;
  });

  // Group expenses by category
  const expensesByCategory = filteredExpenses.reduce((acc, expense) => {
    const category = expense.category
    if (!acc[category]) {
      acc[category] = 0
    }
    acc[category] += expense.amount
    return acc
  }, {})

  // Convert to array for charts
  const chartData = Object.keys(expensesByCategory).map((category, index) => ({
    name: category,
    value: expensesByCategory[category],
    color: COLORS[index % COLORS.length],
  }))

  // Sort data by value (descending)
  chartData.sort((a, b) => b.value - a.value)

  // Group expenses by date for trend chart
  const expensesByDate = filteredExpenses.reduce((acc, expense) => {
    const date = new Date(expense.date).toISOString().split('T')[0];
    if (!acc[date]) {
      acc[date] = 0;
    }
    acc[date] += expense.amount;
    return acc;
  }, {});

  // Convert to array and sort by date
  const trendData = Object.keys(expensesByDate)
    .map(date => ({
      date,
      amount: expensesByDate[date]
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  // Format date for display
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          {chartType === "trend" || chartType === "area" ? (
            <>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{formatDate(label)}</p>
              <p className="text-lg font-semibold text-primary dark:text-primary-light">
                ${payload[0].value.toFixed(2)}
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{payload[0].name}</p>
              <p className="text-lg font-semibold text-primary dark:text-primary-light">
                ${payload[0].value.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {(payload[0].value / chartData.reduce((sum, item) => sum + item.value, 0) * 100).toFixed(1)}% of total
              </p>
            </>
          )}
        </div>
      )
    }
    return null
  }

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

  return (
    <div className="card p-5 transition-all hover:translate-y-[-2px]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-3">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
          <span className="w-8 h-8 rounded-full bg-gradient-accent flex items-center justify-center text-white mr-2">
            <PieChartIcon size={16} />
          </span>
          Expense Analytics
        </h3>

        <div className="flex flex-wrap gap-2">
          <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <button
              onClick={() => setTimeRange("week")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                timeRange === "week"
                  ? "bg-white dark:bg-gray-700 shadow-sm text-primary dark:text-primary-light"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setTimeRange("month")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                timeRange === "month"
                  ? "bg-white dark:bg-gray-700 shadow-sm text-primary dark:text-primary-light"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setTimeRange("year")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                timeRange === "year"
                  ? "bg-white dark:bg-gray-700 shadow-sm text-primary dark:text-primary-light"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              Year
            </button>
            <button
              onClick={() => setTimeRange("all")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                timeRange === "all"
                  ? "bg-white dark:bg-gray-700 shadow-sm text-primary dark:text-primary-light"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              All
            </button>
          </div>

          <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <button
              onClick={() => setChartType("pie")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center ${
                chartType === "pie"
                  ? "bg-white dark:bg-gray-700 shadow-sm text-primary dark:text-primary-light"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              <PieChartIcon size={14} className="mr-1" />
              Pie
            </button>
            <button
              onClick={() => setChartType("bar")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center ${
                chartType === "bar"
                  ? "bg-white dark:bg-gray-700 shadow-sm text-primary dark:text-primary-light"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              <BarChart2Icon size={14} className="mr-1" />
              Bar
            </button>
            <button
              onClick={() => setChartType("trend")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center ${
                chartType === "trend"
                  ? "bg-white dark:bg-gray-700 shadow-sm text-primary dark:text-primary-light"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              <LineChartIcon size={14} className="mr-1" />
              Line
            </button>
            <button
              onClick={() => setChartType("area")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center ${
                chartType === "area"
                  ? "bg-white dark:bg-gray-700 shadow-sm text-primary dark:text-primary-light"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              <TrendingUpIcon size={14} className="mr-1" />
              Area
            </button>
          </div>
        </div>
      </div>

      {(chartData.length === 0 || (chartType === "trend" && trendData.length === 0)) ? (
        <div className="text-center py-12 px-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full mx-auto flex items-center justify-center mb-4">
            <PieChartIcon size={24} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-2">No expense data</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            Add some expenses to see your spending patterns visualized in charts.
          </p>
        </div>
      ) : (
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="h-72">
            {chartType === "pie" && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    innerRadius={40}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    paddingAngle={2}
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth={1}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}

            {chartType === "bar" && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 30, left: 20, bottom: 40 }}
                  barSize={36}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(156, 163, 175, 0.2)" />
                  <XAxis
                    dataKey="name"
                    angle={-45}
                    textAnchor="end"
                    height={70}
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(156, 163, 175, 0.2)' }}
                  />
                  <YAxis
                    tickFormatter={(value) => `$${value}`}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="value"
                    name="Amount"
                    radius={[4, 4, 0, 0]}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}

            {chartType === "trend" && trendData.length > 0 && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trendData}
                  margin={{ top: 10, right: 30, left: 20, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(156, 163, 175, 0.2)" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(156, 163, 175, 0.2)' }}
                  />
                  <YAxis
                    tickFormatter={(value) => `$${value}`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', r: 4 }}
                    activeDot={{ r: 6, fill: '#3b82f6', stroke: 'white', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}

            {chartType === "area" && trendData.length > 0 && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData}
                  margin={{ top: 10, right: 30, left: 20, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(156, 163, 175, 0.2)" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(156, 163, 175, 0.2)' }}
                  />
                  <YAxis
                    tickFormatter={(value) => `$${value}`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorAmount)"
                    dot={{ fill: '#3b82f6', r: 4 }}
                    activeDot={{ r: 6, fill: '#3b82f6', stroke: 'white', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}

      {(chartType === "pie" || chartType === "bar") && chartData.length > 0 && (
        <div className="mt-5 grid grid-cols-2 md:grid-cols-3 gap-3">
          {chartData.slice(0, 6).map((item, index) => (
            <div key={index} className="flex items-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="w-8 h-8 rounded-full flex items-center justify-center mr-3" style={{ backgroundColor: item.color }}>
                <span className="text-xs">{getCategoryIcon(item.name)}</span>
              </div>
              <div>
                <div className="font-medium text-sm text-gray-800 dark:text-gray-200">{item.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  ${item.value.toFixed(2)} ({(item.value / chartData.reduce((sum, i) => sum + i.value, 0) * 100).toFixed(1)}%)
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ExpenseChart
