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
    <div className="min-h-screen bg-[#FFF4DE] text-[#1C1917] p-4 md:p-8 lg:p-10">
      <div className="max-w-6xl mx-auto">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-[#EADBCA]">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1C1917] font-heading">
              Account & Security
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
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
            <Card className="p-6 bg-white border-[#EADBCA]">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="h-20 w-20 rounded-2xl bg-[#1C1917] flex items-center justify-center text-2xl font-black text-[#FFF8ED] border border-[#2C2724] shadow-xs">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1C1917] font-heading">{user?.name}</h2>
                  <span className="inline-block mt-1 bg-[#FAF0DA] text-[#78350F] border border-[#EADBCA] text-[11px] font-bold px-2.5 py-0.5 rounded-lg capitalize">
                    {user?.role} Account
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3.5 border-t border-[#EADBCA] pt-5">
                <div>
                  <span className="text-xs text-[#78716C] font-semibold block mb-1">Email Address</span>
                  <div className="flex items-center justify-between bg-[#FAF0DA]/50 border border-[#EADBCA] rounded-xl px-3.5 py-2.5 text-sm">
                    <span className="text-[#1C1917] font-medium overflow-hidden text-ellipsis whitespace-nowrap">{user?.email}</span>
                    {user?.isEmailVerified ? (
                      <ShieldCheck className="h-4 w-4 text-[#047857] flex-shrink-0" title="Verified" />
                    ) : (
                      <ShieldAlert className="h-4 w-4 text-[#BE123C] flex-shrink-0" title="Unverified" />
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-xs text-[#78716C] font-semibold block mb-1">Phone Number</span>
                  <div className="flex items-center justify-between bg-[#FAF0DA]/50 border border-[#EADBCA] rounded-xl px-3.5 py-2.5 text-sm">
                    <span className="text-[#1C1917] font-medium">{user?.phone || "Not Configured"}</span>
                    {user?.phone && (
                      user?.isPhoneVerified ? (
                        <ShieldCheck className="h-4 w-4 text-[#047857] flex-shrink-0" title="Verified" />
                      ) : (
                        <ShieldAlert className="h-4 w-4 text-[#BE123C] flex-shrink-0" title="Unverified" />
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
            <Card className="p-6 bg-white border-[#EADBCA]">
              <div className="flex items-center justify-between border-b border-[#EADBCA] pb-4 mb-5">
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-[#B45309]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-heading">Active Device Sessions</h3>
                </div>
                <button
                  type="button"
                  onClick={handleRevokeAllOthers}
                  className="text-xs text-[#BE123C] hover:text-[#9F1239] font-bold transition-colors cursor-pointer"
                >
                  Log Out All Devices
                </button>
              </div>

              {sessionsLoading ? (
                <div className="py-10 flex justify-center">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-t-[#B45309] border-r-transparent border-b-[#B45309] border-l-transparent" />
                </div>
              ) : sessionsError ? (
                <p className="text-xs text-[#BE123C] font-semibold">{sessionsError}</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {sessions.map((sess) => (
                    <div
                      key={sess.id}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-150 ${
                        sess.isCurrent
                          ? "bg-[#FFF9EE] border-[#DECFC0] shadow-2xs"
                          : "bg-white border-[#EADBCA] hover:border-[#D0BEA7] shadow-2xs"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${sess.isCurrent ? "bg-[#FAF0DA] text-[#78350F] border border-[#EADBCA]" : "bg-[#FAF0DA]/50 text-[#78716C] border border-[#EADBCA]"}`}>
                          <Monitor className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#1C1917]">{sess.device}</span>
                            {sess.isCurrent && (
                              <span className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[10px] font-bold px-2 py-0.5 rounded-md">
                                Current Device
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#78716C] mt-0.5 font-medium">
                            IP: {sess.ipAddress} • Last Active: {new Date(sess.lastActive).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {!sess.isCurrent && (
                        <button
                          type="button"
                          onClick={() => handleRevokeSession(sess.id)}
                          className="p-1.5 text-[#A8A29E] hover:text-[#BE123C] transition-colors rounded-lg hover:bg-[#FFF1F2] cursor-pointer"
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
            <Card className="p-6 bg-white border-[#EADBCA]">
              <div className="flex items-center gap-2 border-b border-[#EADBCA] pb-4 mb-5">
                <KeyRound className="h-4 w-4 text-[#B45309]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-heading">Change Password</h3>
              </div>

              {passwordError && (
                <div className="bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] rounded-xl p-3 text-xs mb-5 font-semibold shadow-2xs">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] rounded-xl p-3 text-xs mb-5 font-semibold shadow-2xs">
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
