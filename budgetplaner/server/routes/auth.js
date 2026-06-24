const express = require("express")
const router = express.Router()
const jwt = require("jsonwebtoken")
const crypto = require("crypto")
const passport = require("passport")
const User = require("../models/User")
const ActivityLog = require("../models/ActivityLog")
const { authenticate } = require("../middleware/auth")
const { logActivity } = require("../middleware/activityLogger")
const emailService = require("../utils/emailService")
const { generateTokenForUser } = require("../config/passport")

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post("/register", logActivity("user_register"), async (req, res) => {
  try {
    const { name, email, password } = req.body

    // Check if user already exists
    let user = await User.findOne({ email })
    if (user) {
      return res.status(400).json({ message: "User already exists" })
    }

    // Create new user
    user = new User({
      name,
      email,
      password,
    })

    await user.save()

    // Create JWT token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" })

    // Update last login
    user.lastLogin = Date.now()
    await user.save()

    // Return user data and token
    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar: user.avatar,
        monthlyIncome: user.monthlyIncome,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post("/login", logActivity("user_login"), async (req, res) => {
  try {
    const { email, password } = req.body

    // Check if user exists
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" })
    }

    // Check if account is suspended or banned
    if (user.status !== "active") {
      return res.status(403).json({ message: "Your account has been suspended or banned" })
    }

    // Check password
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" })
    }

    // Create JWT token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" })

    // Update last login
    user.lastLogin = Date.now()
    await user.save()

    // Return user data and token
    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar: user.avatar,
        monthlyIncome: user.monthlyIncome,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password")
    res.json(user)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/auth/logout
// @desc    Log user logout
// @access  Private
router.post("/logout", authenticate, logActivity("user_logout"), (req, res) => {
  // No need to do anything server-side for logout as JWT is stateless
  // The client will remove the token
  // We just log the action
  res.json({ message: "Logged out successfully" })
})

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post("/forgot-password", logActivity("password_reset_request"), async (req, res) => {
  try {
    const { email } = req.body

    // Find user by email
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString("hex")

    // Set token and expiration (1 hour)
    user.resetPasswordToken = resetToken
    user.resetPasswordExpires = Date.now() + 3600000 // 1 hour
    await user.save()

    // Send reset email
    try {
      await emailService.sendPasswordResetEmail(user.email, resetToken, user.name)
      res.json({ message: "Password reset email sent" })
    } catch (emailError) {
      console.error("Error sending email:", emailError)

      // Reset the token if email fails
      user.resetPasswordToken = undefined
      user.resetPasswordExpires = undefined
      await user.save()

      return res.status(500).json({ message: "Error sending email. Please try again later." })
    }
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/auth/reset-password/:token
// @desc    Reset password using token
// @access  Public
router.post("/reset-password/:token", logActivity("password_reset"), async (req, res) => {
  try {
    const { password } = req.body
    const { token } = req.params

    // Find user by token and check if token is still valid
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    })

    if (!user) {
      return res.status(400).json({ message: "Password reset token is invalid or has expired" })
    }

    // Set new password
    user.password = password

    // Clear reset token fields
    user.resetPasswordToken = undefined
    user.resetPasswordExpires = undefined

    await user.save()

    // Return success message
    res.json({ message: "Password has been reset successfully" })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/auth/validate-reset-token/:token
// @desc    Validate reset token
// @access  Public
router.get("/validate-reset-token/:token", async (req, res) => {
  try {
    const { token } = req.params

    // Find user by token and check if token is still valid
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    })

    if (!user) {
      return res.status(400).json({ message: "Password reset token is invalid or has expired" })
    }

    // Token is valid
    res.json({ valid: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/auth/google
// @desc    Authenticate with Google
// @access  Public
router.get(
  "/google",
  logActivity("user_login"),
  passport.authenticate("google", { scope: ["profile", "email"] })
)

// @route   GET /api/auth/google/callback
// @desc    Google auth callback
// @access  Public
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/login" }),
  (req, res) => {
    try {
      // Generate JWT token
      const token = generateTokenForUser(req.user)

      // Redirect to frontend with token
      res.redirect(`${process.env.NODE_ENV === "production" ? "" : "http://localhost:3000"}/auth/success?token=${token}`)
    } catch (err) {
      console.error("Error in Google callback:", err)
      res.redirect("/login?error=google_auth_failed")
    }
  }
)

// @route   POST /api/auth/google/token
// @desc    Authenticate with Google token from client
// @access  Public
router.post("/google/token", async (req, res) => {
  try {
    const { token } = req.body

    if (!token) {
      return res.status(400).json({ message: "Token is required" })
    }

    // Verify the token with Google
    const response = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${token}`)

    if (!response.ok) {
      return res.status(400).json({ message: "Invalid token" })
    }

    const userData = await response.json()

    // Check if user exists
    let user = await User.findOne({ googleId: userData.sub })

    if (!user) {
      // Check if user exists with the same email
      user = await User.findOne({ email: userData.email })

      if (user) {
        // Link Google account to existing user
        user.googleId = userData.sub
        user.lastLogin = Date.now()

        // If user doesn't have an avatar but Google provides one, use it
        if (!user.avatar && userData.picture) {
          user.avatar = userData.picture
        }

        await user.save()
      } else {
        // Create new user
        user = new User({
          googleId: userData.sub,
          name: userData.name,
          email: userData.email,
          avatar: userData.picture || "",
          lastLogin: Date.now(),
        })

        await user.save()
      }
    } else {
      // Update last login
      user.lastLogin = Date.now()
      await user.save()
    }

    // Generate JWT token
    const jwtToken = generateTokenForUser(user)

    // Return user data and token
    res.json({
      token: jwtToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar: user.avatar,
        monthlyIncome: user.monthlyIncome,
      },
    })
  } catch (err) {
    console.error("Error in Google token authentication:", err)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
