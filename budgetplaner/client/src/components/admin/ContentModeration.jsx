"use client"

import { useState, useEffect } from "react"
import { RefreshCw, AlertTriangleIcon } from "lucide-react"
import api from "../../utils/api"

const ContentModeration = () => {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchFilteredMessages()
  }, [])

  const fetchFilteredMessages = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await api.get("/admin/content-moderation")
      setLogs(response.data)
    } catch (err) {
      setError("Failed to load filtered messages")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <AlertTriangleIcon size={20} className="text-yellow-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-800 dark:text-white">Content Moderation</h3>
          </div>

          <button
            onClick={fetchFilteredMessages}
            className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
            title="Refresh"
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-8">
          <div className="w-10 h-10 border-4 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="p-8 text-center text-red-500">{error}</div>
      ) : logs.length === 0 ? (
        <div className="p-8 text-center text-gray-500 dark:text-gray-400">
          No filtered messages found. All content is clean!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Committee</th>
                <th className="px-4 py-3">Original Text</th>
                <th className="px-4 py-3">Filtered Text</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr
                  key={log._id}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(log.timestamp)}</td>
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                    {log.user ? log.user.name : "Unknown"}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {log.details?.committee || "Unknown"}
                  </td>
                  <td className="px-4 py-3 text-red-600 dark:text-red-400">
                    {log.details?.originalText || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {log.details?.filteredText || "N/A"}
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

export default ContentModeration
