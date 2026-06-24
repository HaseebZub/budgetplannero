"use client"
import Sidebar from "./Sidebar"
import Header from "./Header"
import { useTheme } from "../../context/ThemeContext"

const Layout = ({ children, title }) => {
  const { darkMode } = useTheme()

  return (
    <div className={`min-h-screen flex ${darkMode ? "dark" : ""}`}>
      <Sidebar />
      <div className="flex-1 flex flex-col md:pl-0">
        <Header title={title} />
        <main className="flex-1 p-4 md:p-6 bg-gray-50 dark:bg-gray-900 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
        <footer className="py-4 px-6 text-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
          <p>© {new Date().getFullYear()} Budget Planner. All rights reserved.</p>
        </footer>
      </div>
    </div>
  )
}

export default Layout
