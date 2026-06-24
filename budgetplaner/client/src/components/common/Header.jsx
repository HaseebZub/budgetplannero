"use client"
import { useState } from "react"
import { useTheme } from "../../context/ThemeContext"
import { useAuth } from "../../context/AuthContext"
import { SunIcon, MoonIcon, SearchIcon, ChevronDownIcon } from "lucide-react"
import NotificationDropdown from "../notifications/NotificationDropdown"

const Header = ({ title }) => {
  const { darkMode, toggleTheme } = useTheme()
  const { user } = useAuth()
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  const toggleProfileMenu = () => {
    setShowProfileMenu(!showProfileMenu)
  }

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm shadow-sm border-b border-gray-200 dark:border-gray-700 py-3 px-4 md:px-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <h1 className="text-xl md:text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">{title}</h1>
        </div>

        <div className="hidden md:flex items-center relative mx-4 flex-1 max-w-md">
          <div className="relative w-full">
            <SearchIcon size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/50 dark:focus:ring-primary-light/50"
            />
          </div>
        </div>

        <div className="flex items-center space-x-1 md:space-x-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
            aria-label="Toggle theme"
          >
            {darkMode ? (
              <SunIcon size={20} className="text-amber-400 hover:text-amber-500" />
            ) : (
              <MoonIcon size={20} className="text-indigo-600 hover:text-indigo-700" />
            )}
          </button>

          <NotificationDropdown />

          <div className="relative">
            <button
              onClick={toggleProfileMenu}
              className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-primary text-white flex items-center justify-center shadow-md">
                {user?.name?.charAt(0) || "U"}
              </div>
              <span className="hidden md:inline text-sm font-medium text-gray-700 dark:text-gray-300">
                {user?.name || "User"}
              </span>
              <ChevronDownIcon size={16} className="hidden md:inline text-gray-500" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-card border border-gray-200 dark:border-gray-700 py-1 z-50 animate-scaleIn">
                <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.name || "User"}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email || "user@example.com"}</p>
                </div>
                <a href="/profile" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                  Your Profile
                </a>
                <a href="/settings" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                  Settings
                </a>
                <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>
                <a href="/logout" className="block px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                  Sign out
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
