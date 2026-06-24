"use client"

import { useState, useEffect, useCallback } from "react"
import api from "../utils/api"

export const useProfile = () => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true)
      const res = await api.get("/profile")
      setProfile(res.data)
      setError(null)
    } catch (err) {
      setError("Failed to fetch profile")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  const updateProfile = async (profileData) => {
    try {
      setLoading(true)
      const res = await api.put("/profile", profileData)
      setProfile(res.data)
      return res.data
    } catch (err) {
      setError("Failed to update profile")
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    profile,
    loading,
    error,
    updateProfile,
    refreshProfile: fetchProfile,
  }
}
