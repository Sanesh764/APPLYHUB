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

const COLORS = ["#B45309", "#2563EB", "#D97706", "#7C3AED", "#059669", "#DC2626"];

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
      <div className="flex-1 flex flex-col items-center justify-center bg-[#FFF4DE] text-[#1C1917] min-h-[80vh] gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-[#B45309]" />
        <p className="text-[#57534E] text-sm animate-pulse font-medium">Loading dashboard overview...</p>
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
    <div className="min-h-screen bg-[#FFF4DE] text-[#1C1917] p-4 md:p-8 lg:p-10 flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col gap-6">
        {/* Banner header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1C1917] font-heading">
              Welcome back{profile?.preferredRole ? `, ${profile.preferredRole}` : ""}
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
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
          <Card className="p-4.5 flex flex-col justify-between bg-white border-[#EADBCA]">
            <span className="text-[11px] text-[#78716C] font-bold uppercase tracking-wider">ATS Score</span>
            <div className="flex items-baseline gap-1.5 mt-3">
              <span className="text-2xl md:text-3xl font-extrabold text-[#B45309] font-heading">{analytics?.atsScore || 0}</span>
              <span className="text-xs text-[#78716C] font-semibold">/100</span>
            </div>
          </Card>

          <Card className="p-4.5 flex flex-col justify-between bg-white border-[#EADBCA]">
            <span className="text-[11px] text-[#78716C] font-bold uppercase tracking-wider">Total Tracked</span>
            <span className="text-2xl md:text-3xl font-extrabold text-[#1C1917] mt-3 font-heading">{analytics?.totalApplications || 0}</span>
          </Card>

          <Card className="p-4.5 flex flex-col justify-between bg-white border-[#EADBCA]">
            <span className="text-[11px] text-[#78716C] font-bold uppercase tracking-wider">Interviews</span>
            <span className="text-2xl md:text-3xl font-extrabold text-[#7C3AED] mt-3 font-heading">{analytics?.counts?.interview || 0}</span>
          </Card>

          <Card className="p-4.5 flex flex-col justify-between bg-white border-[#EADBCA]">
            <span className="text-[11px] text-[#78716C] font-bold uppercase tracking-wider">Offers Received</span>
            <span className="text-2xl md:text-3xl font-extrabold text-[#059669] mt-3 font-heading">{analytics?.counts?.offer || 0}</span>
          </Card>

          <Card className="p-4.5 flex flex-col justify-between col-span-2 lg:col-span-1 bg-white border-[#EADBCA]">
            <span className="text-[11px] text-[#78716C] font-bold uppercase tracking-wider">Response Rate</span>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-2xl md:text-3xl font-extrabold text-[#1C1917] font-heading">{analytics?.responseRate || 0}%</span>
              <span className="text-xs text-[#78716C] font-semibold">overall</span>
            </div>
          </Card>
        </div>

        {/* Charts & Notifications split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weekly Bar Chart (2 Columns width on lg) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Card className="p-5 flex flex-col gap-4 bg-white border-[#EADBCA]">
              <div className="flex items-center justify-between border-b border-[#EADBCA] pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-heading">Weekly Application Activity</h3>
                <span className="text-xs text-[#78716C] font-semibold">Last 7 Days</span>
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.weeklyTimeline || []}>
                    <XAxis dataKey="day" stroke="#78716C" fontSize={12} tickLine={false} />
                    <YAxis stroke="#78716C" fontSize={12} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        border: "1px solid #EADBCA",
                        borderRadius: "10px",
                        color: "#1C1917",
                        fontSize: "12px",
                        boxShadow: "0 4px 12px rgba(28,25,23,0.06)",
                      }}
                    />
                    <Bar dataKey="applications" fill="#1C1917" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Pie Chart / Distribution (1 Column width on lg) */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <Card className="p-5 flex flex-col gap-4 bg-white border-[#EADBCA]">
              <div className="flex items-center justify-between border-b border-[#EADBCA] pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-heading">Pipeline Share</h3>
                <span className="text-xs text-[#78716C] font-semibold">Status Breakdown</span>
              </div>
              <div className="h-60 w-full flex items-center justify-center">
                {pieData.length === 0 ? (
                  <div className="text-xs text-[#78716C] font-medium">No active pipeline stages yet.</div>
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
                          backgroundColor: "#FFFFFF",
                          border: "1px solid #EADBCA",
                          borderRadius: "10px",
                          color: "#1C1917",
                          fontSize: "12px",
                          boxShadow: "0 4px 12px rgba(28,25,23,0.06)",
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
            <Card className="p-0 overflow-hidden bg-white border-[#EADBCA]">
              <div className="border-b border-[#EADBCA] p-4.5 flex justify-between items-center bg-[#FAF0DA]/50">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-heading">Top Recommended Matches</h3>
                <Link to="/jobs" className="text-xs text-[#B45309] hover:text-[#78350F] font-bold flex items-center gap-1">
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-[#F0E5D4]">
                {recommendations.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#78716C]">
                    No recommendations found. Upload your resume to get instant matches.
                  </div>
                ) : (
                  recommendations.map((job) => (
                    <div key={job.id} className="p-4 flex items-center justify-between hover:bg-[#FAF3E5]/60 transition-colors">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {job.logo ? (
                          <img
                            src={job.logo}
                            alt={job.company || "Company"}
                            className="h-9 w-9 rounded-lg bg-[#FFFDF8] border border-[#EADBCA] object-contain p-0.5 flex-shrink-0 shadow-2xs"
                          />
                        ) : (
                          <div className="h-9 w-9 rounded-lg bg-[#FAF0DA] border border-[#EADBCA] flex items-center justify-center flex-shrink-0 text-[#78350F]">
                            <Briefcase className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="font-bold text-xs md:text-sm text-[#1C1917] truncate font-heading">
                            <Link to={`/jobs/${job.id}`} className="hover:text-[#B45309] transition-colors">
                              {job.title}
                            </Link>
                          </h4>
                          <span className="text-[11px] text-[#57534E] mt-0.5 block truncate font-medium">
                            {job.company || "Company"} • {job.location || "Remote"}
                          </span>
                        </div>
                      </div>
                      {job.matchScore != null && (
                        <span className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11px] font-bold px-2 py-0.5 rounded-md flex-shrink-0 ml-3">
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
            <Card className="p-0 overflow-hidden bg-white border-[#EADBCA]">
              <div className="border-b border-[#EADBCA] p-4.5 flex justify-between items-center bg-[#FAF0DA]/50">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-heading">Recent Alerts</h3>
                {notifications.some((n) => !n.read) && (
                  <button
                    type="button"
                    onClick={handleMarkNotificationsRead}
                    className="text-xs text-[#B45309] hover:text-[#78350F] font-bold cursor-pointer"
                  >
                    Mark as read
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#F0E5D4] max-h-[290px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#78716C]">
                    No new notifications. You're up to date!
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif._id}
                      className={`p-3.5 flex items-start gap-3 transition-colors ${
                        !notif.read ? "bg-[#FFF9EE]" : ""
                      }`}
                    >
                      <Bell className={`h-4 w-4 mt-0.5 flex-shrink-0 ${!notif.read ? "text-[#B45309]" : "text-[#A8A29E]"}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className={`text-xs ${!notif.read ? "font-bold text-[#1C1917]" : "font-medium text-[#44403C]"}`}>
                            {notif.title}
                          </h4>
                          <span className="text-[10px] text-[#78716C] font-semibold flex-shrink-0">
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#57534E] mt-1 leading-normal font-medium">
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
