import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import {
  FolderHeart,
  CheckSquare,
  Clock,
  Users,
  Gift,
  XCircle,
  Calendar,
  Briefcase,
  Loader2,
  Search,
  LayoutGrid,
  List,
  ArrowRight,
  MapPin,
  Sparkles,
  ExternalLink,
  X,
  Plus,
  MessageSquarePlus,
  TrendingUp,
  GripVertical,
  FileText,
  Eye,
  EyeOff,
} from "lucide-react";

const STAGES = [
  {
    id: "saved",
    title: "Saved",
    icon: FolderHeart,
    color: "#B45309",
    bg: "bg-[#FEF3C7]",
    text: "text-[#92400E]",
    border: "border-[#FDE68A]",
    dot: "bg-[#D97706]",
    accent: "border-t-[#D97706]",
  },
  {
    id: "applied",
    title: "Applied",
    icon: CheckSquare,
    color: "#2563EB",
    bg: "bg-[#DBEAFE]",
    text: "text-[#1E40AF]",
    border: "border-[#BFDBFE]",
    dot: "bg-[#2563EB]",
    accent: "border-t-[#2563EB]",
  },
  {
    id: "pending",
    title: "Review",
    icon: Clock,
    color: "#D97706",
    bg: "bg-[#FFEDD5]",
    text: "text-[#9A3412]",
    border: "border-[#FED7AA]",
    dot: "bg-[#EA580C]",
    accent: "border-t-[#EA580C]",
  },
  {
    id: "interview",
    title: "Interview",
    icon: Users,
    color: "#7C3AED",
    bg: "bg-[#EDE9FE]",
    text: "text-[#5B21B6]",
    border: "border-[#DDD6FE]",
    dot: "bg-[#7C3AED]",
    accent: "border-t-[#7C3AED]",
  },
  {
    id: "offer",
    title: "Offer",
    icon: Gift,
    color: "#059669",
    bg: "bg-[#D1FAE5]",
    text: "text-[#065F46]",
    border: "border-[#A7F3D0]",
    dot: "bg-[#059669]",
    accent: "border-t-[#059669]",
  },
  {
    id: "rejected",
    title: "Rejected",
    icon: XCircle,
    color: "#DC2626",
    bg: "bg-[#FFE4E6]",
    text: "text-[#9F1239]",
    border: "border-[#FECDD3]",
    dot: "bg-[#DC2626]",
    accent: "border-t-[#DC2626]",
  },
];

const ACTIVE_PROGRESSION = ["saved", "applied", "pending", "interview", "offer"];

const formatNumericSalary = (num, currency = "") => {
  if (!num || Number.isNaN(num)) return null;
  const cur = (currency || "").toUpperCase();
  const isINR = cur === "INR" || cur === "₹" || num >= 500000;
  if (isINR && cur !== "USD" && cur !== "$") {
    if (num >= 100000) {
      const lakhs = num / 100000;
      return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
    }
    return `₹${Math.round(num / 1000)}k`;
  }
  const symbol = cur === "EUR" ? "€" : cur === "GBP" ? "£" : "$";
  if (num >= 1000) {
    return `${symbol}${Math.round(num / 1000)}k`;
  }
  return `${symbol}${num}`;
};

const formatSalary = (job) => {
  if (!job) return null;
  if (typeof job.salary === "number" && job.salary > 0) {
    return formatNumericSalary(job.salary, job.currency);
  }
  if (typeof job.salary === "string") {
    const trimmed = job.salary.trim();
    if (!trimmed || trimmed.toLowerCase() === "not specified") {
      if (job.salaryMin && job.salaryMax) {
        return `${formatNumericSalary(job.salaryMin, job.currency)}–${formatNumericSalary(job.salaryMax, job.currency)}`;
      }
      if (job.salaryMin) return `${formatNumericSalary(job.salaryMin, job.currency)}+`;
      return null;
    }
    if (/^\d+$/.test(trimmed)) {
      return formatNumericSalary(Number(trimmed), job.currency);
    }
    return trimmed;
  }
  return null;
};

const formatRelativeDate = (dateStr) => {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "—";
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const getCompanyInitials = (name) => {
  if (!name || name.toLowerCase() === "company") return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const CompanyAvatar = ({ logo, company, size = "md" }) => {
  const [imgError, setImgError] = useState(false);
  const sizeClass = size === "lg" ? "h-11 w-11 text-sm" : "h-9 w-9 text-xs";

  if (logo && !imgError) {
    return (
      <img
        src={logo}
        alt={company}
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-xl bg-[#FFFDF8] border border-[#EADBCA] object-contain p-1 flex-shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-xl bg-[#FAF0DA] border border-[#EADBCA] flex items-center justify-center flex-shrink-0 font-bold text-[#78350F] font-heading`}
    >
      {company && company.toLowerCase() !== "company" ? (
        getCompanyInitials(company)
      ) : (
        <Briefcase className="h-4 w-4 text-[#92400E]" />
      )}
    </div>
  );
};

const Tracker = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // UI state
  const [viewMode, setViewMode] = useState("board"); // "board" | "list"
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("updated"); // "updated" | "match" | "company"
  const [stageFilter, setStageFilter] = useState("all");
  const [showRejected, setShowRejected] = useState(false);

  // Drag & drop state
  const [draggedAppId, setDraggedAppId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  // Detail Drawer state
  const [selectedApp, setSelectedApp] = useState(null);
  const [noteInput, setNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/applications");
      setApplications(res.data.data.applications || []);
    } catch {
      setError("Failed to load your application pipeline. Please try refreshing.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleMoveStatus = async (appId, newStatus, notes = "") => {
    const targetApp = applications.find((a) => a._id === appId);
    if (!targetApp || (targetApp.status === newStatus && !notes)) return;

    try {
      setUpdatingId(appId);
      setError("");
      const payload = notes ? { status: newStatus, notes } : { status: newStatus };
      const res = await api.put(`/applications/${appId}/status`, payload);
      const updatedApp = res.data?.data?.application;

      if (updatedApp) {
        setApplications((prev) =>
          prev.map((a) => (a._id === appId ? updatedApp : a))
        );
        if (selectedApp?._id === appId) {
          setSelectedApp(updatedApp);
        }
      } else {
        await fetchApplications();
      }
    } catch {
      setError("Failed to update application stage. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!selectedApp || !noteInput.trim()) return;
    try {
      setSavingNote(true);
      await handleMoveStatus(selectedApp._id, selectedApp.status, noteInput.trim());
      setNoteInput("");
    } finally {
      setSavingNote(false);
    }
  };

  const getNextStatus = (current) => {
    const idx = ACTIVE_PROGRESSION.indexOf(current);
    return idx !== -1 && idx < ACTIVE_PROGRESSION.length - 1
      ? ACTIVE_PROGRESSION[idx + 1]
      : null;
  };

  // Metrics
  const stats = useMemo(() => {
    const total = applications.length;
    const byStage = STAGES.reduce((acc, s) => {
      acc[s.id] = applications.filter((a) => a.status === s.id).length;
      return acc;
    }, {});
    const activeCount =
      (byStage.applied || 0) + (byStage.pending || 0) + (byStage.interview || 0);
    const interviewsAndOffers = (byStage.interview || 0) + (byStage.offer || 0);
    const submittedCount = total - (byStage.saved || 0);
    const progressedCount =
      (byStage.pending || 0) +
      (byStage.interview || 0) +
      (byStage.offer || 0);
    const responseRate =
      submittedCount > 0 ? Math.round((progressedCount / submittedCount) * 100) : 0;

    return {
      total,
      byStage,
      activeCount,
      interviewsAndOffers,
      responseRate,
    };
  }, [applications]);

  // Filtered & sorted applications
  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = applications.filter((app) => {
      if (stageFilter !== "all" && app.status !== stageFilter) return false;
      if (viewMode === "board" && stageFilter === "all" && !showRejected && app.status === "rejected") {
        return false;
      }
      if (!q) return true;
      const job = app.jobId || {};
      const title = (job.title || "").toLowerCase();
      const company = (job.company || "").toLowerCase();
      const location = (job.location || "").toLowerCase();
      return title.includes(q) || company.includes(q) || location.includes(q);
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "match") {
        return (b.matchScore || 0) - (a.matchScore || 0);
      }
      if (sortBy === "company") {
        const compA = (a.jobId?.company || "").toLowerCase();
        const compB = (b.jobId?.company || "").toLowerCase();
        return compA.localeCompare(compB);
      }
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

    return list;
  }, [applications, searchQuery, sortBy, stageFilter, viewMode, showRejected]);

  // Visible columns in Board View
  const visibleColumns = useMemo(() => {
    if (stageFilter !== "all") {
      return STAGES.filter((s) => s.id === stageFilter);
    }
    return showRejected ? STAGES : STAGES.filter((s) => s.id !== "rejected");
  }, [stageFilter, showRejected]);

  // Drag handlers
  const onDragStart = (e, appId) => {
    setDraggedAppId(appId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", appId);
  };

  const onDragOverColumn = (e, stageId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverStage !== stageId) setDragOverStage(stageId);
  };

  const onDropColumn = async (e, stageId) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData("text/plain") || draggedAppId;
    setDragOverStage(null);
    setDraggedAppId(null);
    if (appId) {
      await handleMoveStatus(appId, stageId);
    }
  };

  const onDragEnd = () => {
    setDraggedAppId(null);
    setDragOverStage(null);
  };

  return (
    <div className="min-h-screen bg-[#FFF4DE] text-[#1C1917] px-4 py-6 md:px-8 md:py-8 flex flex-col">
      <div className="max-w-[1440px] mx-auto w-full flex-1 flex flex-col gap-6">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF0DA] border border-[#EADBCA] text-[11px] font-bold uppercase tracking-wider text-[#92400E] mb-2">
              <TrendingUp className="h-3 w-3" />
              Career Pipeline
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#1C1917] font-heading">
              Application Tracker
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
              Drag cards across stages, log interview notes, and monitor your response rate.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1C1917] hover:bg-[#292524] text-[#FFF8ED] text-xs font-bold transition-all shadow-xs"
            >
              <Plus className="h-4 w-4" />
              Find More Jobs
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-[#EADBCA] rounded-2xl p-4 shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                Total Tracked
              </p>
              <p className="text-2xl font-extrabold text-[#1C1917] font-heading mt-0.5">
                {stats.total}
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-[#FAF0DA] border border-[#EADBCA] flex items-center justify-center text-[#B45309]">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-white border border-[#EADBCA] rounded-2xl p-4 shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                Active Pipeline
              </p>
              <p className="text-2xl font-extrabold text-[#1D4ED8] font-heading mt-0.5">
                {stats.activeCount}
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-[#DBEAFE] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB]">
              <CheckSquare className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-white border border-[#EADBCA] rounded-2xl p-4 shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                Interviews & Offers
              </p>
              <p className="text-2xl font-extrabold text-[#059669] font-heading mt-0.5">
                {stats.interviewsAndOffers}
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-[#D1FAE5] border border-[#A7F3D0] flex items-center justify-center text-[#059669]">
              <Gift className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-white border border-[#EADBCA] rounded-2xl p-4 shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                Response Rate
              </p>
              <p className="text-2xl font-extrabold text-[#7C3AED] font-heading mt-0.5">
                {stats.responseRate}%
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-[#EDE9FE] border border-[#DDD6FE] flex items-center justify-center text-[#7C3AED]">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Filter & Controls Toolbar */}
        <div className="bg-white border border-[#EADBCA] rounded-2xl p-3.5 shadow-2xs flex flex-col gap-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by job title, company, or location..."
                className="w-full pl-10 pr-8 py-2 rounded-xl bg-[#FFFDF8] border border-[#EADBCA] text-xs font-medium text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#B45309] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Right Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort applications"
                className="px-3 py-2 rounded-xl bg-[#FFFDF8] border border-[#EADBCA] text-xs font-semibold text-[#57534E] focus:outline-none focus:border-[#B45309] cursor-pointer"
              >
                <option value="updated">Sort: Recently Updated</option>
                <option value="match">Sort: Highest Match</option>
                <option value="company">Sort: Company (A–Z)</option>
              </select>

              {/* Show Rejected Toggle (Board View) */}
              {viewMode === "board" && stageFilter === "all" && (
                <button
                  type="button"
                  onClick={() => setShowRejected((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    showRejected
                      ? "bg-[#FFE4E6] border-[#FECDD3] text-[#9F1239]"
                      : "bg-[#FFFDF8] border-[#EADBCA] text-[#57534E] hover:bg-[#FAF0DA]"
                  }`}
                >
                  {showRejected ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                  Rejected ({stats.byStage.rejected || 0})
                </button>
              )}

              {/* View Switcher */}
              <div className="inline-flex items-center bg-[#FAF0DA] p-1 rounded-xl border border-[#EADBCA]">
                <button
                  type="button"
                  onClick={() => setViewMode("board")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "board"
                      ? "bg-white text-[#1C1917] shadow-2xs"
                      : "text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Board
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "list"
                      ? "bg-white text-[#1C1917] shadow-2xs"
                      : "text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  List
                </button>
              </div>
            </div>
          </div>

          {/* Stage Quick Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1 border-t border-[#F4E9D6] scrollbar-none">
            <button
              type="button"
              onClick={() => setStageFilter("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                stageFilter === "all"
                  ? "bg-[#1C1917] text-[#FFF8ED]"
                  : "bg-[#FAF0DA]/70 text-[#57534E] hover:bg-[#FAF0DA]"
              }`}
            >
              All Stages ({stats.total})
            </button>
            {STAGES.map((stage) => {
              const count = stats.byStage[stage.id] || 0;
              const isSelected = stageFilter === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setStageFilter(isSelected ? "all" : stage.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                    isSelected
                      ? `${stage.bg} ${stage.text} ${stage.border}`
                      : "bg-white border-[#EADBCA] text-[#57534E] hover:bg-[#FAF0DA]/60"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${stage.dot}`} />
                  {stage.title}
                  <span className="text-[11px] opacity-75 font-bold">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] rounded-xl p-3.5 text-sm font-semibold shadow-2xs flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="text-[#BE123C] hover:text-[#9F1239] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main Content */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-24 gap-3 bg-white/60 border border-[#EADBCA] rounded-2xl">
            <Loader2 className="h-8 w-8 animate-spin text-[#B45309]" />
            <p className="text-[#78716C] text-xs font-semibold">
              Loading your application pipeline...
            </p>
          </div>
        ) : applications.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center bg-white border border-[#EADBCA] rounded-2xl shadow-2xs">
            <div className="h-14 w-14 rounded-2xl bg-[#FAF0DA] border border-[#EADBCA] flex items-center justify-center text-[#B45309] mb-4">
              <Briefcase className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-[#1C1917] font-heading">
              Your pipeline is empty
            </h3>
            <p className="text-sm text-[#57534E] max-w-md mt-1 mb-5">
              Save or apply to jobs from the job board to start tracking your interviews, match scores, and offers here.
            </p>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-bold transition-colors shadow-xs"
            >
              <Search className="h-4 w-4" />
              Explore Open Roles
            </Link>
          </div>
        ) : viewMode === "board" ? (
          /* BOARD VIEW */
          <div
            className={`grid gap-4 items-stretch ${
              visibleColumns.length === 1
                ? "grid-cols-1 max-w-2xl"
                : visibleColumns.length <= 5
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
                : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
            }`}
          >
            {visibleColumns.map((col) => {
              const Icon = col.icon;
              const colApps = filteredApplications.filter(
                (app) => app.status === col.id
              );
              const isDragTarget = dragOverStage === col.id;

              return (
                <div
                  key={col.id}
                  onDragOver={(e) => onDragOverColumn(e, col.id)}
                  onDragLeave={() => setDragOverStage(null)}
                  onDrop={(e) => onDropColumn(e, col.id)}
                  className={`rounded-2xl border border-t-4 ${col.accent} p-3 flex flex-col gap-3 min-h-[460px] max-h-[74vh] transition-all ${
                    isDragTarget
                      ? "bg-[#FEF3C7]/60 border-[#B45309] ring-2 ring-[#B45309]/20"
                      : "bg-[#FAF0DA]/75 border-[#EADBCA]"
                  }`}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between px-1 pb-2.5 border-b border-[#EADBCA]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-6 w-6 rounded-lg ${col.bg} flex items-center justify-center`}
                      >
                        <Icon className="h-3.5 w-3.5" style={{ color: col.color }} />
                      </span>
                      <h3 className="text-xs font-extrabold text-[#1C1917] uppercase tracking-wider font-heading">
                        {col.title}
                      </h3>
                    </div>
                    <span className="bg-white border border-[#EADBCA] text-[11px] text-[#57534E] px-2 py-0.5 rounded-lg font-bold shadow-2xs">
                      {colApps.length}
                    </span>
                  </div>

                  {/* Column Cards */}
                  <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-0.5">
                    {colApps.length === 0 ? (
                      <div className="flex-1 min-h-[160px] border border-dashed border-[#DFCEB9] rounded-xl flex flex-col items-center justify-center p-4 text-center">
                        <Icon
                          className="h-5 w-5 opacity-30 mb-1.5"
                          style={{ color: col.color }}
                        />
                        <p className="text-[11px] font-medium text-[#A8A29E]">
                          {isDragTarget ? "Drop card here" : "No applications"}
                        </p>
                      </div>
                    ) : (
                      colApps.map((app) => {
                        const job = app.jobId || {};
                        const title = job.title || "Untitled Role";
                        const company =
                          job.company && job.company.toLowerCase() !== "company"
                            ? job.company
                            : "Company not listed";
                        const salaryText = formatSalary(job);
                        const nextStage = getNextStatus(col.id);
                        const isUpdating = updatingId === app._id;
                        const isDragging = draggedAppId === app._id;

                        return (
                          <div
                            key={app._id}
                            draggable
                            onDragStart={(e) => onDragStart(e, app._id)}
                            onDragEnd={onDragEnd}
                            onClick={() => setSelectedApp(app)}
                            className={`group bg-white border border-[#EADBCA] rounded-xl p-3.5 flex flex-col gap-2.5 cursor-pointer transition-all duration-150 hover:border-[#C7B095] hover:shadow-sm shadow-2xs ${
                              isDragging ? "opacity-40 scale-[0.98]" : ""
                            } ${isUpdating ? "opacity-60 pointer-events-none" : ""}`}
                          >
                            {/* Card Top */}
                            <div className="flex items-start gap-2.5">
                              <CompanyAvatar logo={job.logo} company={job.company} />
                              <div className="min-w-0 flex-1">
                                <h4
                                  className="font-bold text-[13px] leading-snug text-[#1C1917] line-clamp-2 font-heading group-hover:text-[#B45309] transition-colors"
                                  title={title}
                                >
                                  {title}
                                </h4>
                                <p className="text-[11px] text-[#57534E] font-semibold mt-0.5 truncate">
                                  {company}
                                </p>
                              </div>
                              <GripVertical className="h-3.5 w-3.5 text-[#D6C7B2] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" />
                            </div>

                            {/* Metadata Pills */}
                            {(salaryText ||
                              app.matchScore > 0 ||
                              (job.location && job.location !== "Not Specified")) && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {salaryText && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FAF0DA] border border-[#EADBCA] text-[#1C1917] text-[10px] font-bold">
                                    {salaryText}
                                  </span>
                                )}
                                {app.matchScore > 0 && (
                                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[10px] font-bold">
                                    <Sparkles className="h-2.5 w-2.5" />
                                    {app.matchScore}%
                                  </span>
                                )}
                                {job.location && job.location !== "Not Specified" && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#F5F5F4] text-[#57534E] text-[10px] font-medium max-w-[130px] truncate">
                                    <MapPin className="h-2.5 w-2.5 flex-shrink-0" />
                                    <span className="truncate">{job.location}</span>
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Card Footer */}
                            <div
                              className="flex items-center justify-between gap-2 pt-2 border-t border-[#F4E9D6]"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <span className="flex items-center gap-1 text-[10px] font-semibold text-[#78716C]">
                                <Calendar className="h-3 w-3" />
                                {formatRelativeDate(app.updatedAt)}
                              </span>

                              <div className="flex items-center gap-1">
                                <select
                                  value={app.status}
                                  onChange={(e) =>
                                    handleMoveStatus(app._id, e.target.value)
                                  }
                                  aria-label="Change application stage"
                                  className="text-[10px] font-bold bg-[#FAF0DA] hover:bg-[#F3E3C3] border border-[#EADBCA] text-[#57534E] rounded-lg px-1.5 py-1 focus:outline-none cursor-pointer"
                                >
                                  {STAGES.map((s) => (
                                    <option key={s.id} value={s.id}>
                                      {s.title}
                                    </option>
                                  ))}
                                </select>

                                {nextStage && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleMoveStatus(app._id, nextStage)
                                    }
                                    title={`Advance to ${
                                      STAGES.find((s) => s.id === nextStage)?.title
                                    }`}
                                    aria-label={`Advance to ${nextStage}`}
                                    className="p-1 rounded-lg bg-[#1C1917] hover:bg-[#B45309] text-[#FFF8ED] transition-colors cursor-pointer"
                                  >
                                    <ArrowRight className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* LIST VIEW */
          <div className="bg-white border border-[#EADBCA] rounded-2xl shadow-2xs overflow-hidden">
            {filteredApplications.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#78716C] font-medium">
                No applications match your current search or stage filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAF0DA]/80 border-b border-[#EADBCA] text-[11px] font-extrabold uppercase tracking-wider text-[#57534E]">
                      <th className="py-3.5 px-4">Role & Company</th>
                      <th className="py-3.5 px-4">Stage</th>
                      <th className="py-3.5 px-4 hidden md:table-cell">Location</th>
                      <th className="py-3.5 px-4 hidden sm:table-cell">Compensation</th>
                      <th className="py-3.5 px-4 hidden lg:table-cell">Match</th>
                      <th className="py-3.5 px-4 hidden sm:table-cell">Updated</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4E9D6] text-xs">
                    {filteredApplications.map((app) => {
                      const job = app.jobId || {};
                      const stage =
                        STAGES.find((s) => s.id === app.status) || STAGES[0];
                      const salaryText = formatSalary(job);

                      return (
                        <tr
                          key={app._id}
                          onClick={() => setSelectedApp(app)}
                          className="hover:bg-[#FFFDF8] transition-colors cursor-pointer"
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <CompanyAvatar logo={job.logo} company={job.company} />
                              <div className="min-w-0">
                                <p className="font-bold text-[#1C1917] font-heading truncate max-w-[260px]">
                                  {job.title || "Untitled Role"}
                                </p>
                                <p className="text-[11px] text-[#57534E] font-medium truncate">
                                  {job.company && job.company.toLowerCase() !== "company"
                                    ? job.company
                                    : "Company not listed"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td
                            className="py-3.5 px-4"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <select
                              value={app.status}
                              onChange={(e) =>
                                handleMoveStatus(app._id, e.target.value)
                              }
                              disabled={updatingId === app._id}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer focus:outline-none ${stage.bg} ${stage.text} ${stage.border}`}
                            >
                              {STAGES.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.title}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 hidden md:table-cell text-[#57534E] font-medium">
                            {job.location && job.location !== "Not Specified"
                              ? job.location
                              : job.remoteType || "—"}
                          </td>
                          <td className="py-3.5 px-4 hidden sm:table-cell font-bold text-[#1C1917]">
                            {salaryText || "—"}
                          </td>
                          <td className="py-3.5 px-4 hidden lg:table-cell">
                            {app.matchScore > 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11px] font-bold">
                                {app.matchScore}%
                              </span>
                            ) : (
                              <span className="text-[#A8A29E]">—</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 hidden sm:table-cell text-[#78716C] font-medium">
                            {formatRelativeDate(app.updatedAt)}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedApp(app);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#FAF0DA] hover:bg-[#EFE0C0] border border-[#EADBCA] text-[#1C1917] font-bold text-[11px] transition-colors cursor-pointer"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Slide-over Application Detail Drawer */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/40 backdrop-blur-[1px]"
          onClick={() => setSelectedApp(null)}
        >
          <div
            className="w-full max-w-lg bg-[#FFFDF8] border-l border-[#EADBCA] h-full overflow-y-auto shadow-2xl p-6 flex flex-col gap-5 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EADBCA]">
              <div className="flex items-start gap-3 min-w-0">
                <CompanyAvatar
                  logo={selectedApp.jobId?.logo}
                  company={selectedApp.jobId?.company}
                  size="lg"
                />
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold text-[#1C1917] font-heading leading-snug">
                    {selectedApp.jobId?.title || "Job Application"}
                  </h2>
                  <p className="text-sm font-semibold text-[#57534E] mt-0.5">
                    {selectedApp.jobId?.company &&
                    selectedApp.jobId.company.toLowerCase() !== "company"
                      ? selectedApp.jobId.company
                      : "Company not listed"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="p-1.5 rounded-xl bg-[#FAF0DA] hover:bg-[#EFE0C0] text-[#57534E] cursor-pointer"
                aria-label="Close details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Key Info */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-[#FAF0DA]/60 border border-[#EADBCA] rounded-xl p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#78716C]">
                  Compensation
                </span>
                <p className="font-bold text-[#1C1917] mt-0.5">
                  {formatSalary(selectedApp.jobId) || "Not disclosed"}
                </p>
              </div>
              <div className="bg-[#FAF0DA]/60 border border-[#EADBCA] rounded-xl p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#78716C]">
                  Location
                </span>
                <p className="font-bold text-[#1C1917] mt-0.5 truncate">
                  {selectedApp.jobId?.location &&
                  selectedApp.jobId.location !== "Not Specified"
                    ? selectedApp.jobId.location
                    : selectedApp.jobId?.remoteType || "Not specified"}
                </p>
              </div>
              <div className="bg-[#FAF0DA]/60 border border-[#EADBCA] rounded-xl p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#78716C]">
                  Match Score
                </span>
                <p className="font-bold text-[#047857] mt-0.5">
                  {selectedApp.matchScore > 0
                    ? `${selectedApp.matchScore}% Match`
                    : "Not scored"}
                </p>
              </div>
              <div className="bg-[#FAF0DA]/60 border border-[#EADBCA] rounded-xl p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#78716C]">
                  Last Updated
                </span>
                <p className="font-bold text-[#1C1917] mt-0.5">
                  {formatRelativeDate(selectedApp.updatedAt)}
                </p>
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex flex-wrap gap-2">
              {(selectedApp.jobId?._id || selectedApp.jobId?.id) && (
                <Link
                  to={`/jobs/${selectedApp.jobId._id || selectedApp.jobId.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1C1917] hover:bg-[#292524] text-[#FFF8ED] text-xs font-bold transition-colors"
                >
                  View Job Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
              {selectedApp.jobId?.applyUrl && (
                <a
                  href={selectedApp.jobId.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#EADBCA] hover:bg-[#FAF0DA] text-[#1C1917] text-xs font-bold transition-colors"
                >
                  Original Posting
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            {/* Stage Selector */}
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#78716C] mb-2">
                Pipeline Stage
              </p>
              <div className="grid grid-cols-3 gap-2">
                {STAGES.map((stage) => {
                  const active = selectedApp.status === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      disabled={updatingId === selectedApp._id}
                      onClick={() => handleMoveStatus(selectedApp._id, stage.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        active
                          ? `${stage.bg} ${stage.text} ${stage.border} ring-2 ring-[#1C1917]/10`
                          : "bg-white border-[#EADBCA] text-[#57534E] hover:bg-[#FAF0DA]"
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${stage.dot}`} />
                      {stage.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add Note */}
            <form onSubmit={handleSaveNote} className="flex flex-col gap-2">
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#78716C]">
                Add Note to Timeline
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="e.g., Completed tech screen, follow up Friday..."
                  className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#EADBCA] text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#B45309]"
                />
                <button
                  type="submit"
                  disabled={savingNote || !noteInput.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
            </form>

            {/* Cover Letter Preview */}
            {selectedApp.coverLetter && (
              <div className="bg-[#FAF0DA]/60 border border-[#EADBCA] rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#78716C] mb-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  Cover Letter
                </div>
                <p className="text-xs text-[#57534E] whitespace-pre-line leading-relaxed max-h-36 overflow-y-auto">
                  {selectedApp.coverLetter}
                </p>
              </div>
            )}

            {/* Activity Timeline */}
            <div className="flex-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#78716C] mb-3">
                Activity History
              </p>
              {selectedApp.history && selectedApp.history.length > 0 ? (
                <div className="space-y-3 border-l-2 border-[#EADBCA] ml-2 pl-4">
                  {[...selectedApp.history].reverse().map((item, idx) => {
                    const st = STAGES.find((s) => s.id === item.status);
                    return (
                      <div key={idx} className="relative">
                        <span
                          className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-[#FFFDF8] ${
                            st?.dot || "bg-[#78716C]"
                          }`}
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase text-[#1C1917]">
                            {st?.title || item.status}
                          </span>
                          <span className="text-[10px] text-[#78716C] font-medium">
                            {formatRelativeDate(item.updatedAt)}
                          </span>
                        </div>
                        {item.notes && (
                          <p className="text-xs text-[#57534E] mt-0.5">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#A8A29E]">No activity recorded yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tracker;
