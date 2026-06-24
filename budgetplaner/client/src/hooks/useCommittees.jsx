"use client"

import { useState, useEffect, useCallback } from "react"
import api from "../utils/api"

export const useCommittees = () => {
  const [committees, setCommittees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCommittees = useCallback(async () => {
    try {
      setLoading(true)
      console.log("Fetching committees...")
      const res = await api.get("/committees")
      console.log("Committees response:", res)

      // Ensure we have an array of committees
      const committeesData = Array.isArray(res.data) ? res.data : [];
      setCommittees(committeesData)
      setError(null)
    } catch (err) {
      console.error("Error fetching committees:", err)
      const errorMessage = err.response?.data?.message || err.message || "Failed to fetch committees";
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCommittees()
  }, [fetchCommittees])

  const getCommittee = async (id) => {
    try {
      if (!id) {
        throw new Error("Committee ID is required");
      }

      setLoading(true)
      console.log(`Making API request to /committees/${id}`)

      // Add a timeout to prevent hanging requests
      const res = await api.get(`/committees/${id}`, {
        timeout: 8000 // 8 second timeout for this specific request
      })

      console.log("API response for committee:", res)

      // Validate the response data
      if (!res.data || typeof res.data !== 'object') {
        throw new Error("Invalid committee data received");
      }

      return res.data
    } catch (err) {
      console.error("API error in getCommittee:", err.response || err)

      // Handle different error types
      let errorMessage = "Unknown error";

      if (err.code === 'ECONNABORTED') {
        errorMessage = "Request timed out. Please try again.";
      } else if (err.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        errorMessage = err.response.data?.message || `Server error: ${err.response.status}`;
      } else if (err.request) {
        // The request was made but no response was received
        errorMessage = "No response from server. Please check your connection.";
      } else {
        // Something happened in setting up the request that triggered an Error
        errorMessage = err.message || "Failed to fetch committee details";
      }

      setError(`Failed to fetch committee: ${errorMessage}`);

      // Create a more informative error object
      const enhancedError = new Error(errorMessage);
      enhancedError.response = err.response;
      enhancedError.request = err.request;
      enhancedError.originalError = err;
      throw enhancedError;
    } finally {
      setLoading(false)
    }
  }

  const createCommittee = async (committeeData) => {
    try {
      setLoading(true)
      const res = await api.post("/committees", committeeData)
      setCommittees((prev) => [...prev, res.data])
      return res.data
    } catch (err) {
      setError("Failed to create committee")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const joinCommittee = async (id) => {
    try {
      setLoading(true)
      const res = await api.post(`/committees/${id}/join`)
      setCommittees((prev) => prev.map((committee) => (committee._id === id ? res.data : committee)))
      return res.data
    } catch (err) {
      setError("Failed to join committee")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const contributeToCommittee = async (id) => {
    try {
      setLoading(true)
      const res = await api.post(`/committees/${id}/contribute`)
      return res.data
    } catch (err) {
      setError("Failed to contribute to committee")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (id, message) => {
    try {
      const res = await api.post(`/committees/${id}/messages`, { text: message })
      return res.data
    } catch (err) {
      setError("Failed to send message")
      throw err
    }
  }

  return {
    committees,
    loading,
    error,
    getCommittee,
    createCommittee,
    joinCommittee,
    contributeToCommittee,
    sendMessage,
    refreshCommittees: fetchCommittees,
  }
}
