const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const path = require("path")
const passport = require("passport")
const http = require("http")
const { Server } = require("socket.io")
const { errorHandler, notFound } = require("./middleware/errorHandler")

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '.env') })
console.log("Environment variables:", {
  PORT: process.env.PORT,
  MONGO_URI: process.env.MONGO_URI,
  NODE_ENV: process.env.NODE_ENV
})

// Import routes and services
const connectDB = require("./config/db")
const { startScheduler } = require("./utils/scheduler")
const notificationService = require("./utils/notificationService")
const authRoutes = require("./routes/auth")
const expenseRoutes = require("./routes/expenses")
const profileRoutes = require("./routes/profile")
const committeeRoutes = require("./routes/committees")
const leaderboardRoutes = require("./routes/leaderboard")
const adminRoutes = require("./routes/admin")
const notificationRoutes = require("./routes/notifications")

// Import passport config
require("./config/passport")

// Initialize Express app
const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Initialize Passport
app.use(passport.initialize())

// Connect to MongoDB
connectDB()

// Start scheduler
startScheduler()

console.log("MongoDB and scheduler enabled")

// API Routes
app.use("/api/auth", authRoutes)
app.use("/api/expenses", expenseRoutes)
app.use("/api/profile", profileRoutes)
app.use("/api/committees", committeeRoutes)
app.use("/api/leaderboard", leaderboardRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/notifications", notificationRoutes)

// Serve static assets in production
if (process.env.NODE_ENV === "production") {
  // Set static folder
  app.use(express.static(path.join(__dirname, "../client/build")))

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../client/build", "index.html"))
  })
}

// Error handling middleware
app.use(notFound)
app.use(errorHandler)

// Create HTTP server
const server = http.createServer(app)

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.NODE_ENV === "production" ? false : ["http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true
  }
})

// Initialize notification service with Socket.IO
notificationService.initialize(io)

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`)

  // Authenticate user and join their personal room
  socket.on("authenticate", (userId) => {
    if (userId) {
      socket.join(`user_${userId}`)
      console.log(`User ${userId} authenticated and joined their room`)
    }
  })

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`)
  })
})

// Start server
const PORT = process.env.PORT || 5000
server.listen(PORT, () => console.log(`Server running on port ${PORT}`))
