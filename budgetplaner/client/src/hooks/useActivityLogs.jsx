"use client"

import { useState, useEffect, useCallback } from "react"
import api from "../utils/api"

export const useActivityLogs = () => {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState("all")
  const [dateRange, setDateRange] = useState({
    startDate: null,
    endDate: null,
  })

  const fetchLogs = useCallback(async (actionFilter = filter, dateFilters = dateRange) => {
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

      const response = await api.get(`/profile/activity?${params.toString()}`)
      setLogs(response.data)
    } catch (err) {
      setError("Failed to load activity logs")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [filter, dateRange])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const exportLogs = async (format = 'csv') => {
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
      const response = await api.get(`/profile/activity/export?${params.toString()}`, {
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
      a.download = `activity_history_${new Date().toISOString().split('T')[0]}.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      setLoading(false)
    } catch (err) {
      setLoading(false)
      console.error('Export failed:', err)
      throw new Error('Export failed. Please try again.')
    }
  }

  return {
    logs,
    loading,
    error,
    filter,
    setFilter,
    dateRange,
    setDateRange,
    fetchLogs,
    exportLogs,
  }
}
