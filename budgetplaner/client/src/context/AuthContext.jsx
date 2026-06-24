"use client"

import { createContext, useState, useEffect, useContext } from "react"
import api from "../utils/api"

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const checkLoggedIn = async () => {
      try {
        const token = localStorage.getItem("token")
        if (token) {
          console.log("Found token in localStorage, verifying...");
          api.defaults.headers.common["Authorization"] = `Bearer ${token}`

          // Get current user from API
          const response = await api.get("/auth/me")
          console.log("User session verified:", response.data.name);
          setUser(response.data)
        } else {
          console.log("No token found, user is not logged in");
        }
      } catch (err) {
        console.error("Error verifying user session:", err);

        // Clear authentication data on error
        localStorage.removeItem("token")
        delete api.defaults.headers.common["Authorization"]

        // Log specific error details
        if (err.response) {
          console.error("Server response:", err.response.status, err.response.data);
        } else if (err.request) {
          console.error("No response received from server");
        } else {
          console.error("Request setup error:", err.message);
        }
      } finally {
        setLoading(false)
      }
    }

    checkLoggedIn()
  }, [])

  const login = async (credentials) => {
    try {
      setError(null)
      console.log("Attempting login with credentials:", { email: credentials.email, passwordLength: credentials.password?.length || 0 })

      // Validate credentials before sending
      if (!credentials.email || !credentials.password) {
        const errorMsg = "Email and password are required";
        setError(errorMsg);
        throw new Error(errorMsg);
      }

      // Call the login API
      const response = await api.post("/auth/login", credentials, {
        headers: {
          "Content-Type": "application/json",
        },
      })

      console.log("Login response:", response.status, response.statusText);

      // Check if we have the expected data
      if (!response.data || !response.data.token || !response.data.user) {
        throw new Error("Invalid response from server");
      }

      const { token, user } = response.data

      // Save token and set headers
      localStorage.setItem("token", token)
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`
      console.log("Token saved and headers set");

      // Set user state
      setUser(user)
      console.log("User logged in successfully:", user.name);
      return user
    } catch (err) {
      console.error("Login error:", err);

      // Handle different types of errors
      let errorMessage = "Login failed";

      if (err.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        errorMessage = err.response.data?.message || `Server error: ${err.response.status}`;
        console.error("Server response error:", err.response.status, err.response.data);
      } else if (err.request) {
        // The request was made but no response was received
        errorMessage = "No response from server. Please check your connection.";
        console.error("No response from server");
      } else {
        // Something happened in setting up the request that triggered an Error
        errorMessage = err.message || "Login failed";
        console.error("Request setup error:", err.message);
      }

      setError(errorMessage);
      throw err;
    }
  }

  const register = async (userData) => {
    try {
      setError(null)
      // Call the real register API
      const response = await api.post("/auth/register", userData)
      const { token, user } = response.data

      // Save token and set headers
      localStorage.setItem("token", token)
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`

      // Set user state
      setUser(user)
      return user
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed")
      throw err
    }
  }

  const logout = async () => {
    try {
      // Log the logout action if user is logged in
      if (user) {
        await api.post("/auth/logout")
      }
    } catch (err) {
      console.error("Error logging logout:", err)
    } finally {
      // Always clear local storage and state
      localStorage.removeItem("token")
      delete api.defaults.headers.common["Authorization"]
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, setUser }}>{children}</AuthContext.Provider>
  )
}
