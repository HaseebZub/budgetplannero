"use client"

import { createContext, useState, useEffect, useContext } from "react"
import { io } from "socket.io-client"
import { useAuth } from "./AuthContext"

const SocketContext = createContext()

export const useSocket = () => useContext(SocketContext)

export const SocketProvider = ({ children }) => {
  const { user } = useAuth()
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  // Initialize socket connection
  useEffect(() => {
    // Create socket connection
    const socketInstance = io(
      process.env.NODE_ENV === "production"
        ? window.location.origin
        : "http://localhost:5001", // Updated to match server port 5001
      {
        withCredentials: true,
      }
    )

    // Set up event listeners
    socketInstance.on("connect", () => {
      console.log("Socket connected")
      setConnected(true)
    })

    socketInstance.on("disconnect", () => {
      console.log("Socket disconnected")
      setConnected(false)
    })

    socketInstance.on("error", (error) => {
      console.error("Socket error:", error)
    })

    // Save socket instance
    setSocket(socketInstance)

    // Clean up on unmount
    return () => {
      socketInstance.disconnect()
    }
  }, [])

  // Authenticate socket when user is available
  useEffect(() => {
    if (socket && user) {
      socket.emit("authenticate", user._id)
    }
  }, [socket, user])

  // Listen for new notifications
  useEffect(() => {
    if (!socket) return

    const handleNewNotification = (notification) => {
      setNotifications((prev) => {
        // Ensure prev is an array
        const prevArray = Array.isArray(prev) ? prev : []
        return [notification, ...prevArray]
      })
      setUnreadCount((prev) => prev + 1)
    }

    socket.on("new_notification", handleNewNotification)

    return () => {
      socket.off("new_notification", handleNewNotification)
    }
  }, [socket])

  // Fetch initial notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user) return

      try {
        const response = await fetch("/api/notifications")
        const data = await response.json()

        // Ensure data is an array
        const notificationsArray = Array.isArray(data) ? data : []
        setNotifications(notificationsArray)

        // Count unread notifications
        const unread = notificationsArray.filter(notification => !notification.isRead).length
        setUnreadCount(unread)
      } catch (error) {
        console.error("Error fetching notifications:", error)
        // Set empty array on error
        setNotifications([])
      }
    }

    fetchNotifications()
  }, [user])

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await fetch(`/api/notifications/${notificationId}/read`, {
        method: "PUT",
      })

      // Update local state
      setNotifications((prev) => {
        // Ensure prev is an array
        if (!Array.isArray(prev)) return []

        return prev.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      })

      // Update unread count
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch (error) {
      console.error("Error marking notification as read:", error)
    }
  }

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await fetch("/api/notifications/read-all", {
        method: "PUT",
      })

      // Update local state
      setNotifications((prev) => {
        // Ensure prev is an array
        if (!Array.isArray(prev)) return []

        return prev.map((notification) => ({ ...notification, isRead: true }))
      })

      // Reset unread count
      setUnreadCount(0)
    } catch (error) {
      console.error("Error marking all notifications as read:", error)
    }
  }

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}
