const Notification = require("../models/Notification")

let io

/**
 * Initialize the notification service with Socket.IO instance
 * @param {Object} socketIo - Socket.IO instance
 */
const initialize = (socketIo) => {
  io = socketIo
}

/**
 * Create a new notification and emit it to the recipient
 * @param {Object} notificationData - Notification data
 * @returns {Promise<Object>} - Created notification
 */
const createNotification = async (notificationData) => {
  try {
    const notification = new Notification(notificationData)
    await notification.save()

    // Emit the notification to the recipient if they are connected
    if (io) {
      io.to(`user_${notification.recipient}`).emit("new_notification", notification)
    }

    return notification
  } catch (error) {
    console.error("Error creating notification:", error)
    throw error
  }
}

/**
 * Create an account update notification
 * @param {string} userId - User ID
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {Object} relatedResource - Related resource information
 * @returns {Promise<Object>} - Created notification
 */
const createAccountUpdateNotification = async (userId, title, message, relatedResource) => {
  return createNotification({
    recipient: userId,
    type: "account_update",
    title,
    message,
    relatedResource: relatedResource || { type: "user", id: userId },
  })
}

/**
 * Create a new message notification
 * @param {string} userId - User ID
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {Object} relatedResource - Related resource information
 * @returns {Promise<Object>} - Created notification
 */
const createNewMessageNotification = async (userId, title, message, relatedResource) => {
  return createNotification({
    recipient: userId,
    type: "new_message",
    title,
    message,
    relatedResource,
  })
}

/**
 * Create an action completed notification
 * @param {string} userId - User ID
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {Object} relatedResource - Related resource information
 * @returns {Promise<Object>} - Created notification
 */
const createActionCompletedNotification = async (userId, title, message, relatedResource) => {
  return createNotification({
    recipient: userId,
    type: "action_completed",
    title,
    message,
    relatedResource,
  })
}

module.exports = {
  initialize,
  createNotification,
  createAccountUpdateNotification,
  createNewMessageNotification,
  createActionCompletedNotification,
}
