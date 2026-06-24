"use client"

import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { useTheme } from "../../context/ThemeContext"
import { LogInIcon, MoonIcon, SunIcon, MailIcon, LockIcon, EyeIcon, EyeOffIcon } from "lucide-react"
import GoogleLoginButton from "../../components/GoogleLoginButton"
import BudgetPlannerLogo from "../../components/BudgetPlannerLogo"

const Login = () => {
  const { login } = useAuth()
  const { darkMode, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Validate form data
    if (!formData.email || !formData.password) {
      setError("Email and password are required");
      setLoading(false);
      return;
    }

    // Log login attempt (without showing password)
    console.log("Login attempt:", { email: formData.email });

    try {
      // Attempt login
      await login(formData)
      console.log("Login successful, redirecting to dashboard");
      navigate("/")
    } catch (err) {
      console.error("Login component error:", err);

      // Handle different error types
      if (err.response) {
        // Server responded with an error
        setError(err.response.data?.message || `Server error: ${err.response.status}`);
      } else if (err.request) {
        // No response received
        setError("No response from server. Please check your connection.");
      } else {
        // Other errors
        setError(err.message || "Login failed. Please check your credentials.");
      }
    } finally {
      setLoading(false)
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  return (
    <div
      className={`min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 px-4 ${darkMode ? "dark" : ""}`}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 dark:opacity-10"></div>

      <div className="absolute top-4 right-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full bg-white dark:bg-gray-800 shadow-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
          aria-label="Toggle theme"
        >
          {darkMode ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        </button>
      </div>

      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-8 rounded-xl shadow-soft backdrop-blur-sm bg-opacity-95 dark:bg-opacity-90 transition-all duration-300 transform hover:scale-[1.01]">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <BudgetPlannerLogo size="medium" />
          </div>
          <h2 className="mt-2 text-lg text-gray-600 dark:text-gray-400">Sign in to your account</h2>
        </div>

        {error && <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MailIcon size={18} className="text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LockIcon size={18} className="text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOffIcon size={18} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                  ) : (
                    <EyeIcon size={18} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <Link
                to="/forgot-password"
                className="text-primary hover:text-primary-dark transition-colors duration-200 font-medium"
              >
                Forgot your password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-soft text-white bg-gradient-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-all duration-200 transform hover:translate-y-[-2px]"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-t-white rounded-full animate-spin mr-2"></div>
                Signing in...
              </>
            ) : (
              <>
                <LogInIcon size={20} className="mr-2" />
                Sign in
              </>
            )}
          </button>

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-gray-300 dark:border-gray-600 w-full"></div>
            <div className="px-3 bg-white dark:bg-gray-800 text-sm text-gray-500 dark:text-gray-400">or</div>
            <div className="border-t border-gray-300 dark:border-gray-600 w-full"></div>
          </div>

          <GoogleLoginButton />

          <div className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6 animate-fadeIn">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-primary hover:text-primary-dark font-medium transition-colors duration-200 underline-offset-2 hover:underline"
            >
              Sign up now
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login
