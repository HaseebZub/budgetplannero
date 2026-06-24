import { useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import api from "../../utils/api"

const GoogleAuthSuccess = () => {
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handleGoogleCallback = async () => {
      try {
        // Get token from URL query params
        const params = new URLSearchParams(location.search)
        const token = params.get("token")

        if (!token) {
          console.error("No token found in URL")
          navigate("/login")
          return
        }

        // Save token to localStorage
        localStorage.setItem("token", token)
        
        // Set auth header for future requests
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`
        
        // Get user data
        const response = await api.get("/auth/me")
        
        // Update user context
        setUser(response.data)
        
        // Redirect to dashboard
        navigate("/")
      } catch (error) {
        console.error("Error processing Google auth callback:", error)
        navigate("/login")
      }
    }

    handleGoogleCallback()
  }, [location, navigate, setUser])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Completing sign in...</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Please wait while we authenticate you.</p>
      </div>
    </div>
  )
}

export default GoogleAuthSuccess
