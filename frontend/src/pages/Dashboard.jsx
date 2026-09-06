import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Bell, ArrowRight, Briefcase, Sparkles, Loader2 } from "lucide-react";

const COLORS = ["#6366f1", "#2563eb", "#f59e0b", "#a855f7", "#10b981", "#ef4444"];

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);

      // 1. Fetch Profile onboarding status
      const profileRes = await api.get("/profile");
      const profileData = profileRes.data.data.profile;
      
      // If profile doesn't exist, redirect to onboarding wizard
      if (!profileData || !profileData.isCompleted) {
        navigate("/onboarding");
        return;
      }
      setProfile(profileData);

      // 2. Fetch Analytics
      const analyticsRes = await api.get("/applications/analytics");
      setAnalytics(analyticsRes.data.data);

      // 3. Fetch top recommended jobs
      try {
        const recRes = await api.get("/jobs/recommended");
        const jobList = recRes.data.data.jobs || [];
        setRecommendations(jobList.slice(0, 4));
      } catch {
        const jobsRes = await api.get("/jobs");
        const jobList = jobsRes.data.data.jobs || [];
        setRecommendations(jobList.slice(0, 4));
      }

      // 4. Fetch in-app notifications
      const notifRes = await api.get("/notifications");
      setNotifications(notifRes.data.data.notifications.slice(0, 4));
    } catch {
      // Keep loading false on failure
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleMarkNotificationsRead = async () => {
    try {
      await api.post("/notifications/read");
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // Silently fail
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-950 text-white min-h-[80vh] gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
        <p className="text-slate-500 text-sm animate-pulse">Loading dashboard overview...</p>
      </div>
    );
  }

  // Formatting data for Recharts Pie chart
  const pieData = analytics
    ? [
        { name: "Saved", value: analytics.counts?.saved || 0 },
        { name: "Applied", value: analytics.counts?.applied || 0 },
        { name: "Pending", value: analytics.counts?.pending || 0 },
        { name: "Interview", value: analytics.counts?.interview || 0 },
        { name: "Offer", value: analytics.counts?.offer || 0 },
        { name: "Rejected", value: analytics.counts?.rejected || 0 },
      ].filter((item) => item.value > 0)
    : [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 lg:p-10 flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col gap-6">
        {/* Banner header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Welcome back{profile?.preferredRole ? `, ${profile.preferredRole}` : ""}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Your application pipeline performance and recommended job matches.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <Link to="/jobs">
              <Button variant="primary" size="md">
                <Sparkles className="h-4 w-4" />
                Find Jobs
              </Button>
            </Link>
            <Link to="/tracker">
              <Button variant="secondary" size="md">
                Application Pipeline
              </Button>
            </Link>
          </div>
        </div>

        {/* Analytics Counter Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 md:gap-4">
          <Card className="p-4 flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">ATS Score</span>
            <div className="flex items-baseline gap-1.5 mt-3">
              <span className="text-2xl md:text-3xl font-bold text-blue-400">{analytics?.atsScore || 0}</span>
              <span className="text-xs text-slate-500 font-medium">/100</span>
            </div>
          </Card>

          <Card className="p-4 flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Total Tracked</span>
            <span className="text-2xl md:text-3xl font-bold text-slate-100 mt-3">{analytics?.totalApplications || 0}</span>
          </Card>

          <Card className="p-4 flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Interviews</span>
            <span className="text-2xl md:text-3xl font-bold text-purple-400 mt-3">{analytics?.counts?.interview || 0}</span>
          </Card>

          <Card className="p-4 flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Offers Received</span>
            <span className="text-2xl md:text-3xl font-bold text-emerald-400 mt-3">{analytics?.counts?.offer || 0}</span>
          </Card>

          <Card className="p-4 flex flex-col justify-between col-span-2 lg:col-span-1">
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Response Rate</span>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-2xl md:text-3xl font-bold text-slate-100">{analytics?.responseRate || 0}%</span>
              <span className="text-xs text-slate-500 font-medium">overall</span>
            </div>
          </Card>
        </div>

        {/* Charts & Notifications split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weekly Bar Chart (2 Columns width on lg) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Card className="p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Weekly Application Activity</h3>
                <span className="text-xs text-slate-500 font-medium">Last 7 Days</span>
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.weeklyTimeline || []}>
                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#090d16",
                        border: "1px solid #1e293b",
                        borderRadius: "8px",
                        color: "#f1f5f9",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="applications" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Pie Chart / Distribution (1 Column width on lg) */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <Card className="p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Pipeline Share</h3>
                <span className="text-xs text-slate-500 font-medium">Status Breakdown</span>
              </div>
              <div className="h-60 w-full flex items-center justify-center">
                {pieData.length === 0 ? (
                  <div className="text-xs text-slate-500 font-medium">No active pipeline stages yet.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#090d16",
                          border: "1px solid #1e293b",
                          borderRadius: "8px",
                          color: "#f1f5f9",
                          fontSize: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Recommended jobs & Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-6">
          {/* Recommended Jobs: 7 columns */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <Card className="p-0 overflow-hidden">
              <div className="border-b border-slate-800 p-4.5 flex justify-between items-center">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Top Recommended Matches</h3>
                <Link to="/jobs" className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1">
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-slate-800/80">
                {recommendations.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No recommendations found. Upload your resume to get instant matches.
                  </div>
                ) : (
                  recommendations.map((job) => (
                    <div key={job.id} className="p-4 flex items-center justify-between hover:bg-slate-850/40 transition-colors">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {job.logo ? (
                          <img
                            src={job.logo}
                            alt={job.company || "Company"}
                            className="h-9 w-9 rounded-md bg-slate-950 border border-slate-800 object-contain p-0.5 flex-shrink-0"
                          />
                        ) : (
                          <div className="h-9 w-9 rounded-md bg-slate-800 border border-slate-700/60 flex items-center justify-center flex-shrink-0 text-slate-400">
                            <Briefcase className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="font-semibold text-xs md:text-sm text-white truncate">
                            <Link to={`/jobs/${job.id}`} className="hover:text-blue-400 transition-colors">
                              {job.title}
                            </Link>
                          </h4>
                          <span className="text-[11px] text-slate-400 mt-0.5 block truncate">
                            {job.company || "Company"} • {job.location || "Remote"}
                          </span>
                        </div>
                      </div>
                      {job.matchScore != null && (
                        <span className="bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 text-[11px] font-semibold px-2 py-0.5 rounded flex-shrink-0 ml-3">
                          {job.matchScore}% Match
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* In-app Notifications: 5 columns */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <Card className="p-0 overflow-hidden">
              <div className="border-b border-slate-800 p-4.5 flex justify-between items-center">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Recent Alerts</h3>
                {notifications.some((n) => !n.read) && (
                  <button
                    type="button"
                    onClick={handleMarkNotificationsRead}
                    className="text-xs text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
                  >
                    Mark as read
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-800/80 max-h-[290px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No new notifications. You're up to date!
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif._id}
                      className={`p-3.5 flex items-start gap-3 transition-colors ${
                        !notif.read ? "bg-blue-950/20" : ""
                      }`}
                    >
                      <Bell className={`h-4 w-4 mt-0.5 flex-shrink-0 ${!notif.read ? "text-blue-400" : "text-slate-500"}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className={`text-xs ${!notif.read ? "font-bold text-white" : "font-medium text-slate-300"}`}>
                            {notif.title}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-medium flex-shrink-0">
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                          {notif.message}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
