import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import CoverLetterModal from "./CoverLetterModal";
import {
  Search,
  MapPin,
  DollarSign,
  Briefcase,
  FileText,
  Bookmark,
  CheckCircle,
  Share2,
  Compass,
  Sparkles,
  Clock,
  ExternalLink,
} from "lucide-react";

const INITIAL_FILTERS = {
  query: "",
  location: "",
  workMode: "any",
  salary: "",
};

const JobSearch = () => {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [filters, setFilters] = useState(INITIAL_FILTERS);

  // Per-job "save to tracker" progress + which jobs are already saved.
  const [savingId, setSavingId] = useState(null);
  const [savedIds, setSavedIds] = useState(() => new Set());

  // Cover letter modal is bound to a single job at a time.
  const [coverLetterJob, setCoverLetterJob] = useState(null);

  // Translate the filter form into the backend's query-param shape.
  const buildParams = useCallback((f, page) => {
    const params = { page, limit: 12 };
    if (f.query) params.query = f.query;
    if (f.location) params.location = f.location;
    if (f.workMode && f.workMode !== "any") params.remoteType = f.workMode;
    if (f.salary) params.salary = f.salary;
    return params;
  }, []);

  const fetchJobs = useCallback(
    async (searchFilters, page = 1, append = false) => {
      try {
        if (append) setLoadingMore(true);
        else setLoading(true);
        setError("");

        const res = await api.get("/jobs", {
          params: buildParams(searchFilters, page),
        });
        let { jobs: jobList = [], pagination: meta = null } = res.data.data || {};

        // If local cache has no matches for a specific search keyword, query live provider aggregator
        if (jobList.length === 0 && searchFilters.query && page === 1) {
          try {
            const searchRes = await api.get("/jobs/search", {
              params: buildParams(searchFilters, page),
            });
            if (searchRes.data?.data?.jobs?.length > 0) {
              jobList = searchRes.data.data.jobs;
              meta = searchRes.data.data.pagination;
            }
          } catch {
            // Keep empty list if live search errors
          }
        }

        setJobs((prev) => (append ? [...prev, ...jobList] : jobList));
        setPagination(meta);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load matching jobs.");
        if (!append) setJobs([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [buildParams]
  );

  useEffect(() => {
    fetchJobs(INITIAL_FILTERS, 1, false);
  }, [fetchJobs]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSuccess("");
    fetchJobs(filters, 1, false);
  };

  const handleLoadMore = () => {
    if (pagination?.hasMore) {
      fetchJobs(filters, pagination.page + 1, true);
    }
  };

  // Bookmark a job into the application tracker (status: saved).
  const handleSaveJob = async (jobId) => {
    setSavingId(jobId);
    setError("");
    setSuccess("");
    try {
      await api.post("/applications", { jobId, status: "saved" });
      setSavedIds((prev) => new Set(prev).add(jobId));
      setSuccess("Job saved to your application tracker.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save job.");
    } finally {
      setSavingId(null);
    }
  };

  // Apply = open the official posting only. No application record is created.
  const handleApply = (job) => {
    if (!job.applyUrl) {
      setError("No application link is available for this job.");
      return;
    }
    window.open(job.applyUrl, "_blank", "noopener,noreferrer");
  };

  const handleShare = (job) => {
    const parts = [`Check out this job: ${job.title} at ${job.company}`];
    if (job.matchScore != null) parts.push(`Match score: ${job.matchScore}%`);
    if (job.applyUrl) parts.push(job.applyUrl);
    navigator.clipboard.writeText(parts.join(" — "));
    setError("");
    setSuccess("Job details copied to clipboard!");
  };

  // Color helper for the match badge.
  const getMatchColor = (score) => {
    if (score >= 80) return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
    if (score >= 60) return "bg-amber-500/10 border-amber-500/20 text-amber-400";
    return "bg-rose-500/10 border-rose-500/20 text-rose-400";
  };

  const formatSalary = (job) => {
    const currency = job.currency || "$";
    const fmt = (n) => Number(n).toLocaleString();
    if (job.salaryMin && job.salaryMax) return `${currency}${fmt(job.salaryMin)} – ${currency}${fmt(job.salaryMax)}`;
    if (job.salaryMax) return `Up to ${currency}${fmt(job.salaryMax)}`;
    if (job.salaryMin) return `From ${currency}${fmt(job.salaryMin)}`;
    if (job.salary) return typeof job.salary === "number" ? `${currency}${fmt(job.salary)}` : job.salary;
    return "Not disclosed";
  };

  const formatPosted = (date) => {
    if (!date) return "Recently";
    const d = new Date(date);
    return Number.isNaN(d.getTime()) ? "Recently" : d.toLocaleDateString();
  };

  const isFiltered = filters.query || filters.location || filters.workMode !== "any" || filters.salary;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 lg:p-10">
      <div className="max-w-7xl mx-auto w-full">
        {/* Page heading */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">Discover Jobs</h1>
            <p className="text-sm text-slate-400 mt-1">
              Explore curated positions across 15+ job sources, matched with your active profile.
            </p>
          </div>
          {pagination?.total != null && (
            <div className="text-xs text-slate-400 font-medium">
              Showing <span className="text-white font-semibold">{jobs.length}</span> of{" "}
              <span className="text-white font-semibold">{pagination.total}</span> positions
            </div>
          )}
        </div>

        {/* Filters bar */}
        <Card className="p-4 md:p-5 mb-8">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 items-end">
            <Input
              id="query"
              name="query"
              label="Keywords or Title"
              placeholder="e.g. React, Engineer"
              value={filters.query}
              onChange={handleInputChange}
            />
            <Input
              id="location"
              name="location"
              label="Location"
              placeholder="e.g. Remote, Pune"
              value={filters.location}
              onChange={handleInputChange}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="workMode" className="text-xs font-medium text-slate-300 tracking-tight">Work Mode</label>
              <select
                id="workMode"
                name="workMode"
                value={filters.workMode}
                onChange={handleInputChange}
                className="w-full rounded-lg bg-slate-950 border border-slate-800 py-2.5 px-3.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors cursor-pointer"
              >
                <option value="any">Any Mode</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">Onsite</option>
              </select>
            </div>
            <Input
              id="salary"
              name="salary"
              type="number"
              label="Min Salary"
              placeholder="e.g. 60000"
              value={filters.salary}
              onChange={handleInputChange}
            />
            <div className="flex items-center gap-2">
              <Button type="submit" variant="primary" size="md" className="flex-1">
                <Search className="h-4 w-4" /> Search
              </Button>
              {isFiltered && (
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setFilters(INITIAL_FILTERS);
                    fetchJobs(INITIAL_FILTERS, 1, false);
                  }}
                  title="Clear filters"
                >
                  Clear
                </Button>
              )}
            </div>
          </form>
        </Card>

        {error && (
          <div className="bg-rose-950/40 border border-rose-800/60 text-rose-300 rounded-lg p-3.5 text-sm mb-6 flex items-center justify-between">
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 rounded-lg p-3.5 text-sm mb-6 flex items-center justify-between">
            <span>{success}</span>
          </div>
        )}

        {/* Card grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <Card key={idx} className="flex flex-col gap-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-slate-800 flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-800 rounded w-3/4" />
                    <div className="h-3 bg-slate-800 rounded w-1/2" />
                  </div>
                </div>
                <div className="space-y-2 py-2">
                  <div className="h-3 bg-slate-800 rounded w-full" />
                  <div className="h-3 bg-slate-800 rounded w-5/6" />
                </div>
                <div className="h-8 bg-slate-800 rounded mt-auto" />
              </Card>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-16 text-center border-dashed">
            <Compass className="h-12 w-12 text-slate-600 mb-3" />
            <h3 className="text-base font-semibold text-white">No Matching Jobs Found</h3>
            <p className="text-slate-400 text-xs mt-1 max-w-sm px-4 leading-relaxed">
              We couldn't find openings matching your active criteria. Try broadening your keywords, location, or work-mode filters.
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                setFilters(INITIAL_FILTERS);
                fetchJobs(INITIAL_FILTERS, 1, false);
              }}
            >
              Reset All Filters
            </Button>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {jobs.map((job) => {
                const saved = savedIds.has(job.id);
                return (
                  <Card key={job.id} className="flex flex-col gap-3.5 p-5" hoverEffect>
                    {/* Header: logo, title, company, match badge */}
                    <div className="flex items-start gap-3.5">
                      {job.logo ? (
                        <img
                          src={job.logo}
                          alt={job.company}
                          className="h-11 w-11 rounded-lg bg-slate-950 border border-slate-800 object-contain p-1 flex-shrink-0"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center flex-shrink-0 text-slate-400">
                          <Briefcase className="h-5 w-5" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm md:text-base text-white leading-snug">
                          <Link to={`/jobs/${job.id}`} className="hover:text-blue-400 transition-colors line-clamp-1" title={job.title}>
                            {job.title}
                          </Link>
                        </h3>
                        <p className="text-xs font-medium text-slate-400 mt-0.5 truncate">{job.company}</p>
                      </div>

                      {job.matchScore != null && (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border flex-shrink-0 ${getMatchColor(
                            job.matchScore
                          )}`}
                        >
                          {job.matchScore}% Match
                        </span>
                      )}
                    </div>

                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-500" />
                        <span className="truncate max-w-[140px]">{job.location || "Anywhere"}</span>
                      </span>

                      {job.remoteType && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-800/80 text-[11px] text-slate-300 font-medium capitalize">
                          {job.remoteType}
                        </span>
                      )}

                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {formatPosted(job.postedAt)}
                      </span>
                    </div>

                    {/* Salary Highlight */}
                    <div className="text-xs font-semibold text-slate-200 flex items-center gap-1">
                      <DollarSign className="h-3.5 w-3.5 text-slate-400 -ml-0.5" />
                      <span>{formatSalary(job)}</span>
                    </div>

                    {/* Description Snippet */}
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                      {job.summary || job.description || "No description provided for this posting."}
                    </p>

                    {/* AI match rationale if available */}
                    {job.why && (
                      <div className="bg-blue-950/30 border border-blue-800/40 rounded-lg p-2.5 flex gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-blue-400 flex-shrink-0 mt-0.5" />
                        <p className="text-[11px] text-slate-300 leading-normal line-clamp-2">{job.why}</p>
                      </div>
                    )}

                    {/* Skills tags */}
                    {Array.isArray(job.skills) && job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/60 text-[10px] font-medium text-slate-300"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.skills.length > 4 && (
                          <span className="px-1 text-[10px] text-slate-500 self-center">
                            +{job.skills.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Actions Footer */}
                    <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3 mt-auto">
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleShare(job)}
                          className="px-2 text-slate-400 hover:text-white"
                          title="Share posting"
                          aria-label="Share posting"
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setCoverLetterJob(job)}
                          className="px-2 text-slate-400 hover:text-white"
                          title="Generate AI Cover Letter"
                          aria-label="Generate AI Cover Letter"
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleSaveJob(job.id)}
                          loading={savingId === job.id}
                          disabled={saved}
                        >
                          {saved ? (
                            <>
                              <CheckCircle className="h-3.5 w-3.5 text-emerald-400" /> Saved
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-3.5 w-3.5" /> Save
                            </>
                          )}
                        </Button>

                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => handleApply(job)}
                          disabled={!job.applyUrl}
                        >
                          Apply <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Pagination / Load more */}
            {pagination?.hasMore && (
              <div className="flex justify-center mt-10">
                <Button type="button" variant="secondary" size="md" onClick={handleLoadMore} loading={loadingMore}>
                  Load More Jobs
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Cover Letter Modal */}
      {coverLetterJob && (
        <CoverLetterModal
          isOpen={!!coverLetterJob}
          onClose={() => setCoverLetterJob(null)}
          jobId={coverLetterJob.id}
          jobTitle={coverLetterJob.title}
          companyName={coverLetterJob.company}
        />
      )}
    </div>
  );
};

export default JobSearch;
