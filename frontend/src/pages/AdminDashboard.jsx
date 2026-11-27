import React, { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { Users, Shield, Clock, ShieldAlert, CheckCircle2, XCircle, Search, RefreshCw } from "lucide-react";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("users"); // users | logs
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [usersSearch, setUsersSearch] = useState("");
  const [logsSearch, setLogsSearch] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const usersResponse = await api.get("/auth/admin/users");
      setUsers(usersResponse.data.data.users);

      const logsResponse = await api.get("/auth/admin/audit-logs?limit=50");
      setLogs(logsResponse.data.data.logs);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin details");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredUsers = users.filter((u) => {
    const term = usersSearch.toLowerCase();
    return (
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      (u.phone && u.phone.includes(term)) ||
      u.role.toLowerCase().includes(term)
    );
  });

  const filteredLogs = logs.filter((l) => {
    const term = logsSearch.toLowerCase();
    return (
      l.event.toLowerCase().includes(term) ||
      l.status.toLowerCase().includes(term) ||
      (l.identifier && l.identifier.toLowerCase().includes(term)) ||
      l.ipAddress.includes(term) ||
      l.device.toLowerCase().includes(term)
    );
  });

  return (
    <div className="min-h-screen bg-[#FFF4DE] text-[#1C1917] p-4 md:p-10 relative">
      <div className="max-w-7xl mx-auto z-10 relative">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-6 border-b border-[#EADBCA]">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1C1917] font-heading">
              Admin Control Center
            </h1>
            <p className="text-[#57534E] mt-1 text-sm md:text-base font-medium">
              System monitoring, audit logs, security history, and user role management.
            </p>
          </div>
          <Button variant="secondary" onClick={fetchData} className="w-full md:w-auto" iconBefore={<RefreshCw className="h-4 w-4" />}>
            Refresh Console
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="flex items-center gap-5 p-6 bg-white border-[#EADBCA]">
            <div className="p-3.5 rounded-2xl bg-[#FAF0DA] text-[#B45309] border border-[#EADBCA] shadow-2xs">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] text-[#78716C] font-bold block uppercase tracking-wider">Total Users</span>
              <span className="text-2xl font-black text-[#1C1917] font-heading mt-1 block">{users.length}</span>
            </div>
          </Card>

          <Card className="flex items-center gap-5 p-6 bg-white border-[#EADBCA]">
            <div className="p-3.5 rounded-2xl bg-[#FAF5FF] text-[#7E22CE] border border-[#E9D5FF] shadow-2xs">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] text-[#78716C] font-bold block uppercase tracking-wider">Admin Staff</span>
              <span className="text-2xl font-black text-[#7E22CE] font-heading mt-1 block">
                {users.filter((u) => u.role === "admin").length}
              </span>
            </div>
          </Card>

          <Card className="flex items-center gap-5 p-6 bg-white border-[#EADBCA]">
            <div className="p-3.5 rounded-2xl bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A] shadow-2xs">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] text-[#78716C] font-bold block uppercase tracking-wider">Recent Audits</span>
              <span className="text-2xl font-black text-[#1C1917] font-heading mt-1 block">{logs.length}</span>
            </div>
          </Card>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] rounded-xl p-4 text-sm mb-6 font-semibold shadow-2xs">
            {error}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-[#EADBCA] mb-8 gap-2">
          <button
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-bold text-sm md:text-base transition-all duration-200 cursor-pointer ${
              activeTab === "users"
                ? "border-[#1C1917] text-[#1C1917]"
                : "border-transparent text-[#78716C] hover:text-[#1C1917]"
            }`}
          >
            <Users className="h-4.5 w-4.5" />
            Users Inventory
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-bold text-sm md:text-base transition-all duration-200 cursor-pointer ${
              activeTab === "logs"
                ? "border-[#1C1917] text-[#1C1917]"
                : "border-transparent text-[#78716C] hover:text-[#1C1917]"
            }`}
          >
            <ShieldAlert className="h-4.5 w-4.5" />
            Security Audit Logs
          </button>
        </div>

        {/* Tab Contents */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-t-[#B45309] border-r-transparent border-b-[#B45309] border-l-transparent"></div>
            <p className="text-[#78716C] text-sm animate-pulse font-semibold">Loading console records...</p>
          </div>
        ) : activeTab === "users" ? (
          <div>
            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#78716C]" />
              <input
                type="text"
                placeholder="Search users by name, email, phone or role..."
                value={usersSearch}
                onChange={(e) => setUsersSearch(e.target.value)}
                className="w-full bg-white border border-[#DECFC0] rounded-xl pl-12 pr-4 py-3 text-sm text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-[#1C1917] focus:ring-2 focus:ring-[#1C1917]/10 transition-all shadow-2xs"
              />
            </div>

            {/* Users Inventory Table */}
            <Card className="p-0 overflow-hidden bg-white border-[#EADBCA]">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EADBCA] bg-[#FAF0DA]/70 text-xs font-bold text-[#57534E] uppercase tracking-wider">
                      <th className="py-4 px-6">Name</th>
                      <th className="py-4 px-6">Email Address</th>
                      <th className="py-4 px-6">Phone Number</th>
                      <th className="py-4 px-6">Account Role</th>
                      <th className="py-4 px-6">Verifications</th>
                      <th className="py-4 px-6">Date Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E5D4] text-sm text-[#44403C] font-medium">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-[#78716C]">
                          No users matched your query.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => (
                        <tr key={user._id} className="hover:bg-[#FAF3E5]/60 transition-colors">
                          <td className="py-4 px-6 text-[#1C1917] font-bold">{user.name}</td>
                          <td className="py-4 px-6">{user.email}</td>
                          <td className="py-4 px-6">{user.phone || "—"}</td>
                          <td className="py-4 px-6">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                                user.role === "admin"
                                  ? "bg-[#FAF5FF] border-[#E9D5FF] text-[#7E22CE]"
                                  : "bg-[#FAF0DA] border-[#EADBCA] text-[#57534E]"
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex gap-2">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                                  user.isEmailVerified
                                    ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                                    : "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
                                }`}
                              >
                                Email
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                                  user.isPhoneVerified
                                    ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                                    : "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
                                }`}
                              >
                                Phone
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-[#78716C] text-xs font-semibold">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        ) : (
          <div>
            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#78716C]" />
              <input
                type="text"
                placeholder="Search audit events by keyword, IP, device, status..."
                value={logsSearch}
                onChange={(e) => setLogsSearch(e.target.value)}
                className="w-full bg-white border border-[#DECFC0] rounded-xl pl-12 pr-4 py-3 text-sm text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-[#1C1917] focus:ring-2 focus:ring-[#1C1917]/10 transition-all shadow-2xs"
              />
            </div>

            {/* Audit Logs Table */}
            <Card className="p-0 overflow-hidden bg-white border-[#EADBCA]">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EADBCA] bg-[#FAF0DA]/70 text-xs font-bold text-[#57534E] uppercase tracking-wider">
                      <th className="py-4 px-6">Timestamp</th>
                      <th className="py-4 px-6">Event Name</th>
                      <th className="py-4 px-6">Target User/ID</th>
                      <th className="py-4 px-6">Status</th>
                      <th className="py-4 px-6">IP Address</th>
                      <th className="py-4 px-6">Client Device</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E5D4] text-sm text-[#44403C] font-medium">
                    {filteredLogs.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-[#78716C]">
                          No audit entries found.
                        </td>
                      </tr>
                    ) : (
                      filteredLogs.map((log) => (
                        <tr key={log._id} className="hover:bg-[#FAF3E5]/60 transition-colors">
                          <td className="py-4 px-6 text-xs text-[#78716C] font-medium">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td className="py-4 px-6 text-[#1C1917] font-bold">
                            <span className="bg-[#FAF0DA] border border-[#EADBCA] px-2 py-0.5 rounded-md text-xs font-mono">
                              {log.event.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-[#57534E] text-xs font-medium truncate max-w-[150px]" title={log.identifier}>
                            {log.userId?.email || log.identifier || "System"}
                          </td>
                          <td className="py-4 px-6">
                            <span className="flex items-center gap-1.5 text-xs">
                              {log.status === "success" ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                                  <span className="text-[#047857] font-bold">Success</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4 text-[#BE123C]" />
                                  <span className="text-[#BE123C] font-bold">Failed</span>
                                </>
                              )}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-xs font-mono text-[#57534E]">{log.ipAddress}</td>
                          <td className="py-4 px-6 text-xs text-[#78716C] truncate max-w-[200px]" title={log.device}>
                            {log.device}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
