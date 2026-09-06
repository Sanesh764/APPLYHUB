import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { FolderHeart, CheckSquare, Clock, Users, Gift, XCircle, ChevronRight, ChevronLeft, Calendar, Briefcase, Loader2 } from "lucide-react";

const Tracker = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileStage, setMobileStage] = useState("all");

  const columns = [
    { id: "saved", title: "Saved", icon: <FolderHeart className="h-4 w-4 text-indigo-400" /> },
    { id: "applied", title: "Applied", icon: <CheckSquare className="h-4 w-4 text-blue-400" /> },
    { id: "pending", title: "Review", icon: <Clock className="h-4 w-4 text-amber-400" /> },
    { id: "interview", title: "Interview", icon: <Users className="h-4 w-4 text-purple-400" /> },
    { id: "offer", title: "Offer", icon: <Gift className="h-4 w-4 text-emerald-400" /> },
    { id: "rejected", title: "Rejected", icon: <XCircle className="h-4 w-4 text-rose-400" /> },
  ];

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/applications");
      setApplications(res.data.data.applications || []);
    } catch {
      setError("Failed to fetch applications pipeline.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleMoveStatus = async (appId, newStatus) => {
    try {
      setError("");
      await api.put(`/applications/${appId}/status`, { status: newStatus });
      fetchApplications();
    } catch {
      setError("Failed to update status.");
    }
  };

  const getNextStatus = (current) => {
    const list = ["saved", "applied", "pending", "interview", "offer"];
    const idx = list.indexOf(current);
    return idx !== -1 && idx < list.length - 1 ? list[idx + 1] : null;
  };

  const getPrevStatus = (current) => {
    const list = ["saved", "applied", "pending", "interview", "offer"];
    const idx = list.indexOf(current);
    return idx > 0 ? list[idx - 1] : null;
  };

  const filteredColumns = mobileStage === "all" 
    ? columns 
    : columns.filter((col) => col.id === mobileStage);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 lg:p-10 flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
        {/* Header & Metrics */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">Application Pipeline</h1>
            <p className="text-sm text-slate-400 mt-1">
              Track your interview pipeline stages, progress submissions, and keep momentum.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
              Total: <strong className="text-white">{applications.length}</strong>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-400">
              Offers: <strong className="text-emerald-300">{applications.filter((a) => a.status === "offer").length}</strong>
            </span>
          </div>
        </div>

        {/* Mobile Stage Selector (hidden on md and up) */}
        <div className="md:hidden flex items-center gap-1.5 overflow-x-auto pb-3 mb-4 scrollbar-none">
          <button
            type="button"
            onClick={() => setMobileStage("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              mobileStage === "all"
                ? "bg-blue-600 text-white"
                : "bg-slate-900 text-slate-400 border border-slate-800"
            }`}
          >
            All Stages ({applications.length})
          </button>
          {columns.map((col) => {
            const count = applications.filter((a) => a.status === col.id).length;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setMobileStage(col.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  mobileStage === col.id
                    ? "bg-blue-600 text-white"
                    : "bg-slate-900 text-slate-400 border border-slate-800"
                }`}
              >
                {col.title} ({count})
              </button>
            );
          })}
        </div>

        {error && (
          <div className="bg-rose-950/40 border border-rose-800/60 text-rose-300 rounded-lg p-3.5 text-sm mb-6 font-medium">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            <p className="text-slate-400 text-xs font-medium">Loading pipeline board...</p>
          </div>
        ) : (
          /* Kanban Board Scrollable Container */
          <div className="flex-1 overflow-x-auto pb-6">
            <div className="flex gap-4.5 min-w-full md:min-w-[1100px] h-full items-start">
              {filteredColumns.map((col) => {
                const colApps = applications.filter((app) => app.status === col.id);

                return (
                  <div
                    key={col.id}
                    className="flex-1 bg-slate-900/50 border border-slate-800/80 rounded-xl p-3.5 flex flex-col gap-3 max-h-[75vh] overflow-y-auto min-w-[240px] md:min-w-[220px]"
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/80">
                      <div className="flex items-center gap-2">
                        {col.icon}
                        <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                          {col.title}
                        </h3>
                      </div>
                      <span className="bg-slate-950 border border-slate-800 text-[11px] text-slate-400 px-2 py-0.5 rounded-md font-semibold">
                        {colApps.length}
                      </span>
                    </div>

                    {/* Cards */}
                    <div className="flex flex-col gap-2.5">
                      {colApps.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-600 font-medium">
                          No jobs in this stage.
                        </div>
                      ) : (
                        colApps.map((app) => {
                          const job = app.jobId || {};
                          const title = job.title || "Job Application";
                          const company = job.company || "Company";
                          const logo = job.logo;
                          const jobId = job._id || job.id || (typeof app.jobId === "string" ? app.jobId : "");
                          const salaryText =
                            typeof job.salary === "number"
                              ? `$${Math.round(job.salary / 1000)}k`
                              : typeof job.salary === "string" &&
                                job.salary.trim() &&
                                job.salary.toLowerCase() !== "not specified"
                              ? job.salary
                              : null;

                          return (
                            <div
                              key={app._id}
                              className="bg-slate-950 border border-slate-800/90 rounded-lg p-3 flex flex-col gap-2.5 transition-colors hover:border-slate-700 shadow-xs"
                            >
                              {/* Card Header */}
                              <div className="flex items-start gap-2.5">
                                {logo ? (
                                  <img
                                    src={logo}
                                    alt={company}
                                    className="h-8 w-8 rounded-md bg-slate-900 border border-slate-800 object-contain p-0.5 flex-shrink-0"
                                  />
                                ) : (
                                  <div className="h-8 w-8 rounded-md bg-slate-900 border border-slate-800 flex items-center justify-center flex-shrink-0 text-slate-400">
                                    <Briefcase className="h-3.5 w-3.5" />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-semibold text-xs text-white truncate" title={title}>
                                    {jobId ? (
                                      <Link to={`/jobs/${jobId}`} className="hover:text-blue-400 transition-colors">
                                        {title}
                                      </Link>
                                    ) : (
                                      title
                                    )}
                                  </h4>
                                  <p className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">
                                    {company}
                                  </p>
                                </div>
                              </div>

                              {/* Info row */}
                              <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium pt-1 border-t border-slate-900">
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {new Date(app.updatedAt).toLocaleDateString()}
                                </span>
                                {salaryText && (
                                  <span className="text-slate-300 font-medium text-[10px] bg-slate-900 px-1.5 py-0.5 rounded">
                                    {salaryText}
                                  </span>
                                )}
                              </div>

                              {/* Stage Shift Controls */}
                              <div className="flex justify-between items-center bg-slate-900/60 rounded-md px-1 py-0.5 border border-slate-800/80 mt-1">
                                {/* Left Shift */}
                                {getPrevStatus(col.id) ? (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveStatus(app._id, getPrevStatus(col.id))}
                                    className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
                                    title={`Move back to ${getPrevStatus(col.id)}`}
                                    aria-label={`Move back to ${getPrevStatus(col.id)}`}
                                  >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                  </button>
                                ) : (
                                  <div className="w-5 h-5" />
                                )}

                                {/* Reject / Restore action */}
                                {col.id !== "rejected" ? (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveStatus(app._id, "rejected")}
                                    className="text-[10px] font-semibold text-rose-400 hover:text-rose-300 transition-colors px-1.5 py-0.5 cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveStatus(app._id, "applied")}
                                    className="text-[10px] font-semibold text-blue-400 hover:text-blue-300 transition-colors px-1.5 py-0.5 cursor-pointer"
                                  >
                                    Restore
                                  </button>
                                )}

                                {/* Right Shift */}
                                {getNextStatus(col.id) ? (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveStatus(app._id, getNextStatus(col.id))}
                                    className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
                                    title={`Advance to ${getNextStatus(col.id)}`}
                                    aria-label={`Advance to ${getNextStatus(col.id)}`}
                                  >
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  </button>
                                ) : (
                                  <div className="w-5 h-5" />
                                )}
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
          </div>
        )}
      </div>
    </div>
  );
};

export default Tracker;
