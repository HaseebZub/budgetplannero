import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ThemeProvider } from "./context/ThemeContext"
import { AuthProvider } from "./context/AuthContext"
import { SocketProvider } from "./context/SocketContext"
import { GoogleOAuthProvider } from "@react-oauth/google"
import ProtectedRoute from "./components/common/ProtectedRoute"
import AdminRoute from "./components/common/AdminRoute"

// Pages
import Login from "./pages/auth/Login"
import Register from "./pages/auth/Register"
import ForgotPassword from "./pages/auth/ForgotPassword"
import ResetPassword from "./pages/auth/ResetPassword"
import GoogleAuthSuccess from "./pages/auth/GoogleAuthSuccess"
import Dashboard from "./pages/client/Dashboard"
import Profile from "./pages/client/Profile"
import Committees from "./pages/client/Committees"
import CommitteeDetail from "./pages/client/CommitteeDetail"
import CommitteeDebug from "./pages/client/CommitteeDebug"
import Leaderboard from "./pages/client/Leaderboard"
import ActivityHistoryPage from "./pages/client/ActivityHistory"
import ModalExamplesPage from "./pages/client/ModalExamplesPage"
import Notifications from "./pages/client/Notifications"
import AdminDashboard from "./pages/admin/Dashboard"
import AdminUsers from "./pages/admin/Users"
import AdminCommittees from "./pages/admin/Committees"
import AdminReports from "./pages/admin/Reports"
import AdminActivityLogs from "./pages/admin/ActivityLogs"

function App() {
  return (
    <GoogleOAuthProvider clientId="118908782332-qlg4f18e94a7a5la39knugn4tug46fr7.apps.googleusercontent.com">
      <AuthProvider>
        <SocketProvider>
          <ThemeProvider>
            <Router>
              <Routes>
              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/auth/success" element={<GoogleAuthSuccess />} />

            {/* User Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/committees"
              element={
                <ProtectedRoute>
                  <Committees />
                </ProtectedRoute>
              }
            />
            <Route
              path="/committees/:id"
              element={
                <ProtectedRoute>
                  <CommitteeDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/committee-debug/:id"
              element={
                <ProtectedRoute>
                  <CommitteeDebug />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leaderboard"
              element={
                <ProtectedRoute>
                  <Leaderboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/activity-history"
              element={
                <ProtectedRoute>
                  <ActivityHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/modal-examples"
              element={
                <ProtectedRoute>
                  <ModalExamplesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <Notifications />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <AdminRoute>
                  <AdminUsers />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/committees"
              element={
                <AdminRoute>
                  <AdminCommittees />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <AdminRoute>
                  <AdminReports />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/activity-logs"
              element={
                <AdminRoute>
                  <AdminActivityLogs />
                </AdminRoute>
              }
            />
          </Routes>
            </Router>
          </ThemeProvider>
        </SocketProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  )
}

export default App
