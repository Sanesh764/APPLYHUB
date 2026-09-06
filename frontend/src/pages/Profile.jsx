import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../hooks/useAuth";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { ShieldAlert, Monitor, LogOut, KeyRound, ShieldCheck } from "lucide-react";

const Profile = () => {
  const { user, logout, logoutAll, getSessions, revokeSession, changePassword } = useAuth();
  
  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState("");
  
  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Fetch active sessions
  const fetchSessions = useCallback(async () => {
    try {
      setSessionsLoading(true);
      const data = await getSessions();
      setSessions(data || []);
    } catch (err) {
      setSessionsError(err || "Failed to load sessions");
    } finally {
      setSessionsLoading(false);
    }
  }, [getSessions]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
    setPasswordError("");
    setPasswordSuccess("");
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      setPasswordError("All fields are required.");
      return;
    }
    if (passwordData.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordLoading(true);
    setPasswordError("");
    setPasswordSuccess("");

    try {
      const msg = await changePassword(passwordData.currentPassword, passwordData.newPassword);
      setPasswordSuccess(msg || "Password changed successfully! You will be logged out shortly.");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      // Redirect to login occurs automatically since changePassword calls revokeAllUserSessions
    } catch (err) {
      setPasswordError(err);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId) => {
    try {
      await revokeSession(sessionId);
      // Refresh session list
      fetchSessions();
    } catch (err) {
      alert("Failed to revoke session: " + err);
    }
  };

  const handleRevokeAllOthers = async () => {
    if (window.confirm("Are you sure you want to log out of all devices? This will also log you out of your current session.")) {
      await logoutAll();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 lg:p-10">
      <div className="max-w-6xl mx-auto">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Account & Security
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage your personal credentials, active devices, and session security.
            </p>
          </div>
          <Button variant="danger" size="md" onClick={logout} className="md:w-auto w-full" iconBefore={<LogOut className="h-4 w-4" />}>
            Sign Out
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Info Card */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <Card className="p-6">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="h-20 w-20 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold text-white border border-blue-500/30">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">{user?.name}</h2>
                  <span className="inline-block mt-1 bg-blue-950/60 text-blue-400 border border-blue-800/60 text-[11px] font-semibold px-2.5 py-0.5 rounded capitalize">
                    {user?.role} Account
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3.5 border-t border-slate-800 pt-5">
                <div>
                  <span className="text-xs text-slate-400 font-medium block mb-1">Email Address</span>
                  <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm">
                    <span className="text-slate-300 overflow-hidden text-ellipsis whitespace-nowrap">{user?.email}</span>
                    {user?.isEmailVerified ? (
                      <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0" title="Verified" />
                    ) : (
                      <ShieldAlert className="h-4 w-4 text-rose-400 flex-shrink-0" title="Unverified" />
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-medium block mb-1">Phone Number</span>
                  <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm">
                    <span className="text-slate-300">{user?.phone || "Not Configured"}</span>
                    {user?.phone && (
                      user?.isPhoneVerified ? (
                        <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0" title="Verified" />
                      ) : (
                        <ShieldAlert className="h-4 w-4 text-rose-400 flex-shrink-0" title="Unverified" />
                      )
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Column 2 & 3: Tabs / Action Panels */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Active Sessions Panel */}
            <Card className="p-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-blue-400" />
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">Active Device Sessions</h3>
                </div>
                <button
                  type="button"
                  onClick={handleRevokeAllOthers}
                  className="text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors cursor-pointer"
                >
                  Log Out All Devices
                </button>
              </div>

              {sessionsLoading ? (
                <div className="py-10 flex justify-center">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-t-blue-500 border-r-transparent border-b-blue-500 border-l-transparent" />
                </div>
              ) : sessionsError ? (
                <p className="text-xs text-rose-400 font-medium">{sessionsError}</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {sessions.map((sess) => (
                    <div
                      key={sess.id}
                      className={`flex items-center justify-between p-3.5 rounded-lg border transition-colors ${
                        sess.isCurrent
                          ? "bg-blue-950/20 border-blue-800/40"
                          : "bg-slate-950 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-md ${sess.isCurrent ? "bg-blue-600/10 text-blue-400" : "bg-slate-900 text-slate-400"}`}>
                          <Monitor className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-100">{sess.device}</span>
                            {sess.isCurrent && (
                              <span className="bg-blue-950/60 border border-blue-800/60 text-blue-400 text-[10px] font-semibold px-2 py-0.2 rounded">
                                Current Device
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            IP: {sess.ipAddress} • Last Active: {new Date(sess.lastActive).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {!sess.isCurrent && (
                        <button
                          type="button"
                          onClick={() => handleRevokeSession(sess.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors rounded hover:bg-rose-950/30 cursor-pointer"
                          title="Revoke Device Access"
                          aria-label="Revoke Device Access"
                        >
                          <LogOut className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Change Password Panel */}
            <Card className="p-6">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-4 mb-5">
                <KeyRound className="h-4 w-4 text-blue-400" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">Change Password</h3>
              </div>

              {passwordError && (
                <div className="bg-rose-950/40 border border-rose-800/60 text-rose-300 rounded-lg p-3 text-xs mb-5 font-medium">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 rounded-lg p-3 text-xs mb-5 font-medium">
                  {passwordSuccess}
                </div>
              )}

              <form onSubmit={handleChangePasswordSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  id="currentPassword"
                  name="currentPassword"
                  label="Current Password"
                  type="password"
                  placeholder="••••••••"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordInputChange}
                  required
                  className="md:col-span-2"
                />

                <Input
                  id="newPassword"
                  name="newPassword"
                  label="New Password"
                  type="password"
                  placeholder="••••••••"
                  value={passwordData.newPassword}
                  onChange={handlePasswordInputChange}
                  required
                />

                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  label="Confirm New Password"
                  type="password"
                  placeholder="••••••••"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordInputChange}
                  required
                />

                <div className="md:col-span-2 flex justify-end mt-2">
                  <Button type="submit" variant="primary" size="md" loading={passwordLoading} className="w-full md:w-auto">
                    Update Password
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
