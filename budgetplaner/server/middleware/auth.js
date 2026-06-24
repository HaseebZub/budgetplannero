const jwt = require("jsonwebtoken")
const User = require("../models/User")

// Middleware to verify JWT token
exports.authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header("Authorization")?.replace("Bearer ", "")

    if (!token) {
      return res.status(401).json({ message: "No token, authorization denied" })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Find user by id
    const user = await User.findById(decoded.userId)

    if (!user) {
      return res.status(401).json({ message: "User not found" })
    }

    if (user.status !== "active") {
      return res.status(403).json({ message: "Account is suspended or banned" })
    }

    // Add user to request object
    req.user = user
    next()
  } catch (err) {
    res.status(401).json({ message: "Token is not valid" })
  }
}

// Middleware to check if user is admin
exports.isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next()
  } else {
    res.status(403).json({ message: "Access denied. Admin privileges required" })
  }
}
