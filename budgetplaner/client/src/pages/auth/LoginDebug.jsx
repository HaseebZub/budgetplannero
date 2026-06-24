"use client"

import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { useTheme } from "../../context/ThemeContext"
import { LogInIcon, MoonIcon, SunIcon, BugIcon } from "lucide-react"
import axios from "axios"

const LoginDebug = () => {
  const { login } = useAuth()
  const { darkMode, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: "john@example.com",
    password: "password123",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [debugInfo, setDebugInfo] = useState({
    requestSent: false,
    responseReceived: false,
    serverResponse: null,
    errorDetails: null,
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleDirectLogin = async () => {
    setError("")
    setLoading(true)
    setDebugInfo({
      requestSent: false,
      responseReceived: false,
      serverResponse: null,
      errorDetails: null,
    })

    try {
      // Make a direct axios call to the server
      setDebugInfo(prev => ({ ...prev, requestSent: true }))
      console.log("Making direct API call to login endpoint")
      
      const response = await axios.post("http://localhost:5001/api/auth/login", formData, {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 10000,
      })
      
      setDebugInfo(prev => ({ 
        ...prev, 
        responseReceived: true,
        serverResponse: {
          status: response.status,
          statusText: response.statusText,
          hasToken: !!response.data?.token,
          hasUser: !!response.data?.user,
        }
      }))
      
      console.log("Direct login successful:", response.data)
      
      // Store token manually
      if (response.data?.token) {
        localStorage.setItem("token", response.data.token)
        console.log("Token saved to localStorage")
      }
      
      // Navigate to dashboard
      setTimeout(() => {
        navigate("/")
      }, 2000)
    } catch (err) {
      console.error("Direct login error:", err)
      
      setDebugInfo(prev => ({ 
        ...prev, 
        errorDetails: {
          message: err.message,
          hasResponse: !!err.response,
          responseStatus: err.response?.status,
          responseData: err.response?.data,
          hasRequest: !!err.request,
        }
      }))
      
      // Handle different error types
      if (err.response) {
        setError(err.response.data?.message || `Server error: ${err.response.status}`)
      } else if (err.request) {
        setError("No response from server. Please check your connection.")
      } else {
        setError(err.message || "Login failed. Please check your credentials.")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleContextLogin = async () => {
    setError("")
    setLoading(true)
    setDebugInfo({
      requestSent: false,
      responseReceived: false,
      serverResponse: null,
      errorDetails: null,
    })

    try {
      // Use the context login function
      setDebugInfo(prev => ({ ...prev, requestSent: true }))
      console.log("Using AuthContext login function")
      
      await login(formData)
      
      setDebugInfo(prev => ({ 
        ...prev, 
        responseReceived: true,
        serverResponse: {
          status: "Success",
          hasToken: true,
        }
      }))
      
      console.log("Context login successful")
      
      // Navigate to dashboard
      setTimeout(() => {
        navigate("/")
      }, 2000)
    } catch (err) {
      console.error("Context login error:", err)
      
      setDebugInfo(prev => ({ 
        ...prev, 
        errorDetails: {
          message: err.message,
          hasResponse: !!err.response,
          responseStatus: err.response?.status,
          responseData: err.response?.data,
          hasRequest: !!err.request,
        }
      }))
      
      // Error is already handled by the login function
      setError(err.message || "Login failed. Please check your credentials.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className={`min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 ${darkMode ? "dark" : ""}`}
    >
      <div className="absolute top-4 right-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full bg-white dark:bg-gray-800 shadow-md hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label="Toggle theme"
        >
          {darkMode ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        </button>
      </div>

      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Login Debug</h1>
          <h2 className="mt-2 text-lg text-gray-600 dark:text-gray-400">Test login functionality</h2>
        </div>

        {error && <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>}

        <div className="mt-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Enter your password"
              />
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <button
              onClick={handleDirectLogin}
              disabled={loading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-t-white rounded-full animate-spin mr-2"></div>
                  Testing Direct Login...
                </>
              ) : (
                <>
                  <BugIcon size={20} className="mr-2" />
                  Test Direct Login
                </>
              )}
            </button>
            
            <button
              onClick={handleContextLogin}
              disabled={loading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-t-white rounded-full animate-spin mr-2"></div>
                  Testing Context Login...
                </>
              ) : (
                <>
                  <LogInIcon size={20} className="mr-2" />
                  Test Context Login
                </>
              )}
            </button>
          </div>
          
          {/* Debug Information */}
          <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-md">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Debug Information</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span>Request Sent:</span>
                <span className={debugInfo.requestSent ? "text-green-500" : "text-red-500"}>
                  {debugInfo.requestSent ? "Yes" : "No"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Response Received:</span>
                <span className={debugInfo.responseReceived ? "text-green-500" : "text-red-500"}>
                  {debugInfo.responseReceived ? "Yes" : "No"}
                </span>
              </div>
              
              {debugInfo.serverResponse && (
                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                  <h4 className="font-medium mb-1">Server Response:</h4>
                  <pre className="bg-gray-200 dark:bg-gray-800 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify(debugInfo.serverResponse, null, 2)}
                  </pre>
                </div>
              )}
              
              {debugInfo.errorDetails && (
                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                  <h4 className="font-medium mb-1 text-red-500">Error Details:</h4>
                  <pre className="bg-gray-200 dark:bg-gray-800 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify(debugInfo.errorDetails, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>

          <div className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
            <Link to="/login" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
              Back to normal login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginDebug
