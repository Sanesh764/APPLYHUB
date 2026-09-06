import React, { Suspense, lazy, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { useAuth } from "./hooks/useAuth";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import AppFooter from "./components/layout/AppFooter";
import {
  Sparkles,
  Shield,
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  Briefcase,
  FileText,
  CheckSquare,
  Loader2,
  Menu,
  X,
} from "lucide-react";

// Lazy-loaded Pages for code-splitting & fast initial load
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const VerifyOTP = lazy(() => import("./pages/VerifyOTP"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const Resumes = lazy(() => import("./pages/Resumes"));
const JobSearch = lazy(() => import("./pages/JobSearch"));
const JobDetails = lazy(() => import("./pages/JobDetails"));
const Tracker = lazy(() => import("./pages/Tracker"));
const Profile = lazy(() => import("./pages/Profile"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

const RouteLoading = () => (
  <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-400">
    <Loader2 className="h-7 w-7 animate-spin text-blue-500" />
    <span className="text-xs font-medium text-slate-400">Loading...</span>
  </div>
);

// Professional navigation layout wrapper for protected routes
const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", to: "/", icon: LayoutDashboard, exact: true },
    { label: "Find Jobs", to: "/jobs", icon: Briefcase, matchPrefix: true },
    { label: "Tracker", to: "/tracker", icon: CheckSquare },
    { label: "Resumes", to: "/resumes", icon: FileText },
    { label: "Profile", to: "/profile", icon: UserIcon },
  ];

  const isItemActive = (item) => {
    if (item.exact) return location.pathname === item.to;
    if (item.matchPrefix) return location.pathname.startsWith(item.to);
    return location.pathname === item.to;
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 text-white font-bold text-lg tracking-tight group">
            <div className="p-1.5 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400 group-hover:bg-blue-600/20 transition-colors">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <span>ApplyHub</span>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = isItemActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? "text-white bg-slate-800 border border-slate-700/80 shadow-xs"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-blue-400" : "text-slate-400"}`} />
                  {item.label}
                </Link>
              );
            })}

            {user?.role === "admin" && (
              <Link
                to="/admin"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  location.pathname === "/admin"
                    ? "text-purple-300 bg-purple-950/40 border border-purple-800/60"
                    : "text-purple-400 hover:text-purple-300 hover:bg-purple-950/20"
                }`}
              >
                <Shield className="h-4 w-4 text-purple-400" />
                Admin
              </Link>
            )}
          </nav>

          {/* Desktop Right Side: User pill + Logout */}
          <div className="hidden md:flex items-center gap-3">
            {user?.name && (
              <span className="text-xs text-slate-400 font-medium max-w-[140px] truncate" title={user.name}>
                {user.name}
              </span>
            )}
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-colors cursor-pointer border border-transparent hover:border-rose-900/30"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center md:hidden gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800/80 bg-slate-950 py-3 px-2 flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isItemActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "text-white bg-slate-800 border border-slate-700"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-blue-400" : "text-slate-400"}`} />
                  {item.label}
                </Link>
              );
            })}

            {user?.role === "admin" && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium text-purple-400 hover:text-purple-300 hover:bg-purple-950/20 transition-colors"
              >
                <Shield className="h-4 w-4 text-purple-400" />
                Admin Panel
              </Link>
            )}

            <div className="border-t border-slate-800/80 mt-2 pt-2 flex items-center justify-between px-3.5 py-2">
              <span className="text-xs text-slate-400 truncate max-w-[200px]">
                {user?.name || user?.email}
              </span>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="flex items-center gap-1 text-xs font-medium text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>
      <AppFooter />
    </div>
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Onboarding (Protected but outside dashboard layout) */}
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        }
      />

      {/* Protected Pages */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
          
        }
      />
      <Route
        path="/resumes"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Resumes />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <JobSearch />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs/:jobId"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <JobDetails />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tracker"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Tracker />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Profile />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          </AdminRoute>
        }
      />

      {/* Catch-all Redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Suspense fallback={<RouteLoading />}>
          <AppRoutes />
        </Suspense>
      </AuthProvider>
    </Router>
  );
}

export default App;
