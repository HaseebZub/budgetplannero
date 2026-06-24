"use client"

import { useState, useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { useTheme } from "../../context/ThemeContext"
import { MoonIcon, SunIcon, LockIcon, EyeIcon, EyeOffIcon, ArrowLeftIcon } from "lucide-react"
import api from "../../utils/api"

const ResetPassword = () => {
  const { token } = useParams()
  const { darkMode, toggleTheme } = useTheme()

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [validatingToken, setValidatingToken] = useState(true)
  const [tokenValid, setTokenValid] = useState(false)

  useEffect(() => {
    // Validate token when component mounts
    const validateToken = async () => {
      try {
        await api.get(`/auth/validate-reset-token/${token}`)
        setTokenValid(true)
      } catch (err) {
        setError("Password reset link is invalid or has expired")
        setTokenValid(false)
      } finally {
        setValidatingToken(false)
      }
    }

    validateToken()
  }, [token])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    // Validate passwords
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    setLoading(true)

    try {
      await api.post(`/auth/reset-password/${token}`, { password: formData.password })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  if (validatingToken) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 ${darkMode ? "dark" : ""}`}
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Validating reset link...</p>
        </div>
      </div>
    )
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Budget Planner</h1>
          <h2 className="mt-2 text-lg text-gray-600 dark:text-gray-400">Reset your password</h2>
        </div>

        {error && <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>}

        {!tokenValid ? (
          <div className="space-y-6">
            <div className="p-4 bg-yellow-100 text-yellow-700 rounded-md">
              <p>This password reset link is invalid or has expired.</p>
            </div>
            <div className="text-center">
              <Link to="/forgot-password" className="text-primary hover:text-primary-dark">
                Request a new password reset link
              </Link>
            </div>
          </div>
        ) : success ? (
          <div className="space-y-6">
            <div className="p-4 bg-green-100 text-green-700 rounded-md">
              <p>Your password has been reset successfully!</p>
            </div>
            <div className="text-center">
              <Link to="/login" className="text-primary hover:text-primary-dark flex items-center justify-center">
                <ArrowLeftIcon size={16} className="mr-2" />
                Back to login
              </Link>
            </div>
          </div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LockIcon size={18} className="text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10 pr-10 w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={togglePasswordVisibility}
                  >
                    {showPassword ? (
                      <EyeOffIcon size={18} className="text-gray-400" />
                    ) : (
                      <EyeIcon size={18} className="text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LockIcon size={18} className="text-gray-400" />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="pl-10 w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-t-white rounded-full animate-spin mr-2"></div>
                  Resetting...
                </>
              ) : (
                "Reset Password"
              )}
            </button>

            <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              <Link to="/login" className="text-primary hover:text-primary-dark">
                Back to login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default ResetPassword
