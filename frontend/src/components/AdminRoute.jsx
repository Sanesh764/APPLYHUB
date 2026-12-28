import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#FFF4DE] text-[#1C1917]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#1C1917] border-t-transparent"></div>
          <p className="text-[#78716C] text-sm font-semibold tracking-wide">Loading Admin Portal...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    // Redirect non-admins to the home page
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;
