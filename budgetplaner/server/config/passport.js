const passport = require("passport")
const GoogleStrategy = require("passport-google-oauth20").Strategy
const User = require("../models/User")
const jwt = require("jsonwebtoken")

// Configure Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/api/auth/google/callback",
      scope: ["profile", "email"],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user already exists in our database
        let user = await User.findOne({ googleId: profile.id })

        if (user) {
          // User exists, update last login
          user.lastLogin = Date.now()
          await user.save()
          return done(null, user)
        }

        // Check if user exists with the same email
        user = await User.findOne({ email: profile.emails[0].value })

        if (user) {
          // Link Google account to existing user
          user.googleId = profile.id
          user.lastLogin = Date.now()
          
          // If user doesn't have an avatar but Google provides one, use it
          if (!user.avatar && profile.photos && profile.photos.length > 0) {
            user.avatar = profile.photos[0].value
          }
          
          await user.save()
          return done(null, user)
        }

        // Create new user
        const newUser = new User({
          googleId: profile.id,
          name: profile.displayName,
          email: profile.emails[0].value,
          avatar: profile.photos && profile.photos.length > 0 ? profile.photos[0].value : "",
          lastLogin: Date.now(),
        })

        await newUser.save()
        return done(null, newUser)
      } catch (err) {
        console.error("Error in Google OAuth strategy:", err)
        return done(err, null)
      }
    }
  )
)

// Serialize user for the session
passport.serializeUser((user, done) => {
  done(null, user.id)
})

// Deserialize user from the session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id)
    done(null, user)
  } catch (err) {
    done(err, null)
  }
})

// Helper function to generate JWT token for Google OAuth users
const generateTokenForUser = (user) => {
  return jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" })
}

module.exports = { generateTokenForUser }
