"use client"
import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import {
  HomeIcon,
  UserIcon,
  UsersIcon,
  TrophyIcon,
  PieChartIcon as ChartPieIcon,
  LogOutIcon,
  ShieldAlertIcon,
  LayoutDashboardIcon,
  ClockIcon,
  BellIcon,
  MenuIcon,
  XIcon
} from "lucide-react"

const Sidebar = () => {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const isAdmin = user?.role === "admin"

  const userLinks = [
    { path: "/", label: "Dashboard", icon: <HomeIcon size={20} /> },
    { path: "/profile", label: "Profile", icon: <UserIcon size={20} /> },
    { path: "/committees", label: "Committees", icon: <UsersIcon size={20} /> },
    { path: "/leaderboard", label: "Leaderboard", icon: <TrophyIcon size={20} /> },
    { path: "/activity-history", label: "Activity History", icon: <ClockIcon size={20} /> },
    { path: "/notifications", label: "Notifications", icon: <BellIcon size={20} /> },
    { path: "/modal-examples", label: "Modal Examples", icon: <LayoutDashboardIcon size={20} /> },
  ]

  const adminLinks = [
    { path: "/admin", label: "Dashboard", icon: <HomeIcon size={20} /> },
    { path: "/admin/users", label: "Users", icon: <UserIcon size={20} /> },
    { path: "/admin/committees", label: "Committees", icon: <UsersIcon size={20} /> },
    { path: "/admin/reports", label: "Reports", icon: <ChartPieIcon size={20} /> },
    { path: "/admin/activity-logs", label: "Activity & Moderation", icon: <ShieldAlertIcon size={20} /> },
  ]

  const links = isAdmin ? adminLinks : userLinks

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
  }

  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen)
  }

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={toggleMobileSidebar}
        className="fixed top-4 left-4 z-50 md:hidden bg-white dark:bg-gray-800 p-2 rounded-md shadow-md"
      >
        <MenuIcon size={24} className="text-primary dark:text-primary-light" />
      </button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed md:relative inset-y-0 left-0 z-50 md:z-0 transform ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-all duration-300 ${
          isCollapsed ? "w-20" : "w-64"
        } bg-white dark:bg-gray-800 shadow-card h-full flex flex-col`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className={`font-bold bg-gradient-primary bg-clip-text text-transparent ${isCollapsed ? "hidden" : "text-xl"}`}>
            Budget Planner
          </h2>

          <div className="flex items-center">
            {/* Close button for mobile */}
            <button
              onClick={toggleMobileSidebar}
              className="md:hidden p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 mr-2"
            >
              <XIcon size={20} className="text-gray-500 dark:text-gray-400" />
            </button>

            {/* Collapse button for desktop */}
            <button
              onClick={toggleSidebar}
              className="hidden md:block p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {isCollapsed ? (
                <MenuIcon size={20} className="text-gray-500 dark:text-gray-400" />
              ) : (
                <XIcon size={20} className="text-gray-500 dark:text-gray-400" />
              )}
            </button>
          </div>
        </div>

        {/* User profile section */}
        <div className={`p-4 border-b border-gray-200 dark:border-gray-700 ${isCollapsed ? "items-center" : ""}`}>
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-medium">
              {user?.name?.charAt(0) || "U"}
            </div>
            {!isCollapsed && (
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-800 dark:text-white">{user?.name || "User"}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email || "user@example.com"}</p>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {links.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`flex items-center ${isCollapsed ? "justify-center" : ""} px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group hover:bg-primary/10 dark:hover:bg-primary-dark/10 ${
                    location.pathname === link.path
                      ? "bg-primary/10 text-primary dark:bg-primary-dark/20 dark:text-primary-light"
                      : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  <span className={`${isCollapsed ? "" : "mr-3"} text-current`}>{link.icon}</span>
                  {!isCollapsed && <span>{link.label}</span>}

                  {isCollapsed && (
                    <span className="absolute left-full ml-6 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                      {link.label}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-3 mt-auto border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={logout}
            className={`flex items-center ${isCollapsed ? "justify-center" : ""} w-full px-3 py-2.5 text-sm font-medium rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors`}
          >
            <span className={`${isCollapsed ? "" : "mr-3"}`}>
              <LogOutIcon size={20} />
            </span>
            {!isCollapsed && "Logout"}

            {isCollapsed && (
              <span className="absolute left-full ml-6 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                Logout
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
