const ActivityLog = require("../models/ActivityLog")

/**
 * Log user activity
 * @param {string} action - The action performed
 * @param {Object} customDetails - Additional custom details about the action
 * @returns {Function} Middleware function
 */
const logActivity = (action, customDetails = {}) => {
  return async (req, res, next) => {
    const originalSend = res.send

    // Override res.send to capture response before sending
    res.send = function (data) {
      // Only log successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          const userId = req.user ? req.user._id : null
          const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress
          const userAgent = req.headers["user-agent"] || "Unknown"

          // Parse response data if it's JSON
          let responseData = {}
          try {
            if (typeof data === 'string' && data.startsWith('{')) {
              responseData = JSON.parse(data)
            }
          } catch (e) {
            // Ignore parsing errors
          }

          // Create activity log
          const activityLog = new ActivityLog({
            user: userId,
            action,
            details: {
              method: req.method,
              path: req.path,
              // Filter sensitive data from request body
              body: filterSensitiveData(req.body),
              params: req.params,
              query: req.query,
              userAgent,
              // Include custom details
              ...customDetails,
              // Include response status
              status: res.statusCode,
              // Include timestamp for when the request was received
              requestTime: new Date(),
            },
            ip,
          })

          // Save log asynchronously (don't wait for it)
          activityLog.save().catch(err => console.error("Error saving activity log:", err))
        } catch (err) {
          console.error("Error in activity logger:", err)
        }
      }

      // Call the original send function
      originalSend.call(this, data)
      return this
    }

    next()
  }
}

/**
 * Log user activity directly (not as middleware)
 * @param {string} action - The action performed
 * @param {Object} userId - User ID
 * @param {Object} details - Additional details about the action
 * @param {string} ip - IP address
 */
const createActivityLog = async (action, userId, details = {}, ip = "0.0.0.0") => {
  try {
    const activityLog = new ActivityLog({
      user: userId,
      action,
      details,
      ip,
    })

    await activityLog.save()
    return activityLog
  } catch (err) {
    console.error("Error creating activity log:", err)
    return null
  }
}

/**
 * Filter sensitive data from request body
 * @param {Object} body - Request body
 * @returns {Object} Filtered body
 */
const filterSensitiveData = (body) => {
  if (!body) return {};

  // Create a copy of the body
  const filteredBody = { ...body }

  // List of sensitive fields to remove
  const sensitiveFields = ['password', 'currentPassword', 'newPassword', 'confirmPassword', 'token', 'resetPasswordToken']

  // Remove sensitive fields
  sensitiveFields.forEach(field => {
    if (filteredBody[field]) {
      filteredBody[field] = '[REDACTED]'
    }
  })

  return filteredBody
}

module.exports = { logActivity, createActivityLog }
