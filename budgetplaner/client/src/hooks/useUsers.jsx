"use client"

import { useState, useEffect, useCallback } from "react"
import api from "../utils/api"

export const useUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true)
      const res = await api.get("/admin/users")
      setUsers(res.data)
      setError(null)
    } catch (err) {
      setError("Failed to fetch users")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const updateUserStatus = async (userId, action) => {
    try {
      setLoading(true)
      const res = await api.put(`/admin/users/${userId}/status`, { action })
      setUsers((prev) => prev.map((user) => (user._id === userId ? res.data : user)))
      return res.data
    } catch (err) {
      setError(`Failed to ${action} user`)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    users,
    loading,
    error,
    updateUserStatus,
    refreshUsers: fetchUsers,
  }
}
