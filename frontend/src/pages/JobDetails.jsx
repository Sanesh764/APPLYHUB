import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import CoverLetterModal from "./CoverLetterModal";
import {
  ArrowLeft,
  Briefcase,
  MapPin,
  DollarSign,
  GraduationCap,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Loader2,
  Bookmark,
  Share2,
  FileText,
  Link2,
} from "lucide-react";

const JobDetails = () => {
  const { jobId } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isCLOpen, setIsCLOpen] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get(`/jobs/${jobId}`);
        const { job: jobData } = res.data.data;
        setJob(jobData);
        
        // Check if this job is already saved in applications
        const appsRes = await api.get("/applications");
        const alreadySaved = (appsRes.data.data || []).some(
          (app) => app.jobId?._id === jobId || app.jobId === jobId
        );
        setSaved(alreadySaved);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load job details.");
      } finally {
        setLoading(false);
      }
    };
    if (jobId) fetchDetails();
  }, [jobId]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await api.post("/applications", { jobId, status: "saved" });
      setSaved(true);
      setSuccess("Job saved to your application tracker.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save job.");
    } finally {
      setSaving(false);
    }
  };

  const handleShare = () => {
    if (!job) return;
    const shareText = `Check out this job: ${job.title} at ${job.company} — ${window.location.href}`;
    navigator.clipboard.writeText(shareText);
    setSuccess("Job details page URL copied to clipboard!");
  };

  const getMatchColor = (score) => {
    if (score >= 80) return "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]";
    if (score >= 60) return "bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]";
    return "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]";
  };

  const formatSalary = (j) => {
    const currency = j.currency || "$";
    const fmt = (n) => Number(n).toLocaleString();
    if (j.salaryMin && j.salaryMax) return `${currency}${fmt(j.salaryMin)} – ${currency}${fmt(j.salaryMax)}`;
    if (j.salaryMax) return `Up to ${currency}${fmt(j.salaryMax)}`;
    if (j.salaryMin) return `From ${currency}${fmt(j.salaryMin)}`;
    return j.salary || "Not Specified";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF4DE] text-[#1C1917] flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-[#B45309]" />
        <p className="text-[#57534E] text-sm animate-pulse font-medium">Loading position details & AI insights...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-[#FFF4DE] text-[#1C1917] flex flex-col items-center justify-center p-6 text-center">
        <AlertTriangle className="h-14 w-14 text-[#BE123C] mb-4" />
        <h3 className="text-xl font-bold font-heading">Failed to load Job Details</h3>
        <p className="text-[#57534E] text-sm mt-2 max-w-sm">{error || "The job posting could not be found."}</p>
        <Link to="/jobs" className="mt-6">
          <Button variant="secondary"><ArrowLeft className="h-4 w-4" /> Back to Job Search</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF4DE] text-[#1C1917] p-4 md:p-8 lg:p-10">
      <div className="max-w-7xl mx-auto w-full flex flex-col gap-6">
        {/* Back Link / Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[#78716C]">
          <Link to="/jobs" className="inline-flex items-center gap-1.5 hover:text-[#1C1917] transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Discover Jobs
          </Link>
          <span className="text-[#DECFC0]">/</span>
          <span className="text-[#1C1917] truncate max-w-xs">{job.title}</span>
        </div>

        {success && (
          <div className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] rounded-xl p-3.5 text-sm font-semibold shadow-2xs">
            {success}
          </div>
        )}

        {/* Hero Header Section */}
        <Card className="p-6 md:p-7 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white border-[#EADBCA]">
          <div className="flex items-start md:items-center gap-4">
            {job.logo ? (
              <img
                src={job.logo}
                alt={job.company}
                className="h-14 w-14 rounded-2xl bg-[#FFFDF8] border border-[#EADBCA] object-contain p-1.5 flex-shrink-0 shadow-2xs"
              />
            ) : (
              <div className="h-14 w-14 rounded-2xl bg-[#FAF0DA] border border-[#EADBCA] flex items-center justify-center flex-shrink-0 text-[#78350F] shadow-2xs">
                <Briefcase className="h-6 w-6" />
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#1C1917] leading-tight font-heading">{job.title}</h1>
                {job.isInternship && (
                  <span className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[11px] font-bold px-2.5 py-0.5 rounded-lg">
                    Internship
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-[#B45309] mt-1">{job.company}</p>
              <div className="text-xs text-[#57534E] mt-1 flex flex-wrap items-center gap-2.5 font-medium">
                <span className="capitalize">Source: {job.source}</span>
                <span className="text-[#DECFC0]">•</span>
                <span>Posted {new Date(job.postedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <Button
              variant="outline"
              size="md"
              onClick={handleShare}
              title="Share posting"
              aria-label="Share posting"
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => setIsCLOpen(true)}
              title="Generate AI Cover Letter"
            >
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Cover Letter</span>
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={handleSave}
              loading={saving}
              disabled={saved}
              className="flex-1 md:flex-initial"
            >
              <Bookmark className="h-4 w-4" /> {saved ? "Saved" : "Save Job"}
            </Button>
            {job.applyUrl && (
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 md:flex-initial"
              >
                <Button variant="primary" size="md" className="w-full">
                  Apply Now <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            )}
          </div>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (8 cols): Description & Details */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Meta Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-xs font-medium text-[#57534E]">
              <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-white border border-[#EADBCA] shadow-2xs">
                <span className="text-[11px] text-[#78716C] uppercase tracking-wider font-bold">Compensation</span>
                <span className="text-[#1C1917] font-bold text-sm flex items-center gap-0.5">
                  <DollarSign className="h-4 w-4 text-[#B45309] -ml-1" />
                  {formatSalary(job)}
                </span>
              </div>
              <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-white border border-[#EADBCA] shadow-2xs">
                <span className="text-[11px] text-[#78716C] uppercase tracking-wider font-bold">Work Mode</span>
                <span className="text-[#1C1917] font-bold text-sm flex items-center gap-1.5 capitalize">
                  <MapPin className="h-4 w-4 text-[#78716C]" />
                  {job.remoteType || "Onsite"}
                </span>
              </div>
              <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-white border border-[#EADBCA] shadow-2xs">
                <span className="text-[11px] text-[#78716C] uppercase tracking-wider font-bold">Experience</span>
                <span className="text-[#1C1917] font-bold text-sm flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-[#78716C]" />
                  {job.experience || "Not Specified"}
                </span>
              </div>
              <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-white border border-[#EADBCA] shadow-2xs">
                <span className="text-[11px] text-[#78716C] uppercase tracking-wider font-bold">Education</span>
                <span className="text-[#1C1917] font-bold text-sm flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-[#78716C]" />
                  {job.education || "Not Specified"}
                </span>
              </div>
            </div>

            {/* Internship details section if applicable */}
            {job.isInternship && (
              <Card className="flex flex-col gap-4 bg-white border-[#EADBCA]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] border-b border-[#EADBCA] pb-2.5 font-heading">
                  Internship Details
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs md:text-sm">
                  <div>
                    <span className="text-[#78716C] block font-semibold text-xs">Stipend</span>
                    <span className="text-[#1C1917] font-bold">{job.internshipDetails?.stipend}</span>
                  </div>
                  <div>
                    <span className="text-[#78716C] block font-semibold text-xs">Duration</span>
                    <span className="text-[#1C1917] font-bold">{job.internshipDetails?.duration}</span>
                  </div>
                  <div>
                    <span className="text-[#78716C] block font-semibold text-xs">Type</span>
                    <span className="text-[#1C1917] font-bold">{job.internshipDetails?.internshipType}</span>
                  </div>
                  <div>
                    <span className="text-[#78716C] block font-semibold text-xs">PPO Availability</span>
                    <span className="text-[#1C1917] font-bold">{job.internshipDetails?.ppoAvailability}</span>
                  </div>
                  <div>
                    <span className="text-[#78716C] block font-semibold text-xs">Start Date</span>
                    <span className="text-[#1C1917] font-bold">{job.internshipDetails?.startDate}</span>
                  </div>
                  <div>
                    <span className="text-[#78716C] block font-semibold text-xs">Eligibility</span>
                    <span className="text-[#1C1917] font-bold">{job.internshipDetails?.eligibility}</span>
                  </div>
                </div>
              </Card>
            )}

            {/* Job Description */}
            <Card className="flex flex-col gap-4 bg-white border-[#EADBCA]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] border-b border-[#EADBCA] pb-2.5 font-heading">
                Job Description
              </h3>
              <p className="text-xs md:text-sm text-[#44403C] leading-relaxed whitespace-pre-wrap">
                {job.description}
              </p>
            </Card>

            {/* Responsibilities */}
            {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 && (
              <Card className="flex flex-col gap-4 bg-white border-[#EADBCA]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] border-b border-[#EADBCA] pb-2.5 font-heading">
                  Key Responsibilities
                </h3>
                <ul className="list-disc list-inside flex flex-col gap-2 text-xs md:text-sm text-[#44403C]">
                  {job.responsibilities.map((resp, idx) => (
                    <li key={idx} className="leading-relaxed">{resp}</li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Skills & Technologies */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="flex flex-col gap-4 bg-white border-[#EADBCA]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] border-b border-[#EADBCA] pb-2.5 font-heading">
                  Required Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(job.skills) && job.skills.length > 0 ? (
                    job.skills.map((skill) => (
                      <span key={skill} className="px-2.5 py-1 rounded-lg bg-[#FAF0DA] text-xs font-semibold text-[#292524] border border-[#EADBCA]">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#78716C] font-medium">Not Specified</span>
                  )}
                </div>
              </Card>

              <Card className="flex flex-col gap-4 bg-white border-[#EADBCA]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] border-b border-[#EADBCA] pb-2.5 font-heading">
                  Technologies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(job.technologies) && job.technologies.length > 0 ? (
                    job.technologies.map((tech) => (
                      <span key={tech} className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8]">
                        {tech}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#78716C] font-medium">Not Specified</span>
                  )}
                </div>
              </Card>
            </div>

            {/* Benefits & Perks */}
            {Array.isArray(job.benefits) && job.benefits.length > 0 && (
              <Card className="flex flex-col gap-4 bg-white border-[#EADBCA]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] border-b border-[#EADBCA] pb-2.5 font-heading">
                  Benefits & Perks
                </h3>
                <div className="flex flex-wrap gap-2">
                  {job.benefits.map((benefit, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#047857]">
                      {benefit}
                    </span>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Right Column (4 cols): AI compatibility & Company Info */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* AI Match Card */}
            {job.matchScore != null && (
              <Card className="flex flex-col gap-4 border border-[#EADBCA] bg-[#FFF9EE] shadow-xs">
                <div className="flex items-center justify-between border-b border-[#EADBCA] pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#B45309]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] font-heading">AI Match Details</h3>
                  </div>
                  <span className={`inline-block px-2.5 py-0.5 rounded-lg text-xs font-bold border ${getMatchColor(job.matchScore)}`}>
                    {job.matchScore}% Score
                  </span>
                </div>

                {/* AI Recommendation summary */}
                <div className="text-xs md:text-sm text-[#1C1917] font-semibold leading-relaxed">
                  {job.recommendation}
                </div>

                <div className="text-xs text-[#57534E] leading-relaxed italic border-t border-[#EADBCA] pt-3">
                  "{job.why}"
                </div>

                {/* Missing skills overlap */}
                {Array.isArray(job.missingSkills) && job.missingSkills.length > 0 && (
                  <div className="border-t border-[#EADBCA] pt-3 flex flex-col gap-2">
                    <span className="text-xs text-[#78716C] font-bold uppercase tracking-wider">Missing Skill Gaps</span>
                    <div className="flex flex-wrap gap-1.5">
                      {job.missingSkills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-[#FFF1F2] border border-[#FECDD3] text-[10px] font-bold text-[#BE123C]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {Array.isArray(job.resumeSuggestions) && job.resumeSuggestions.length > 0 && (
                  <div className="border-t border-[#EADBCA] pt-3 flex flex-col gap-2">
                    <span className="text-xs text-[#78716C] font-bold uppercase tracking-wider">Resume Suggestions</span>
                    <ul className="list-disc list-inside flex flex-col gap-1.5 text-xs text-[#57534E]">
                      {job.resumeSuggestions.map((s, idx) => (
                        <li key={idx} className="leading-relaxed">{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}

            {/* AI Career Assistant */}
            {job.matchScore != null && (
              <Card className="flex flex-col gap-4 bg-white border-[#EADBCA]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] border-b border-[#EADBCA] pb-2.5 font-heading">
                  AI Career Assistant
                </h3>
                <div className="flex flex-col gap-4 text-xs md:text-sm">
                  <div>
                    <span className="text-[#78716C] block uppercase text-[10px] tracking-wider font-bold mb-1">Interview Readiness</span>
                    <span className="text-[#1C1917] font-bold flex items-center gap-1.5">
                      <CheckCircle className="h-4 w-4 text-[#047857]" /> {job.interviewReadiness}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#78716C] block uppercase text-[10px] tracking-wider font-bold mb-1">Difficulty Level</span>
                    <span className="text-[#1C1917] font-bold capitalize">{job.difficultyLevel}</span>
                  </div>
                  
                  {Array.isArray(job.interviewTopics) && job.interviewTopics.length > 0 && (
                    <div>
                      <span className="text-[#78716C] block uppercase text-[10px] tracking-wider font-bold mb-1">Expected Topics</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {job.interviewTopics.map((topic, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-[#FAF0DA] text-[10px] text-[#44403C] font-semibold border border-[#EADBCA]">
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {Array.isArray(job.prepRoadmap) && job.prepRoadmap.length > 0 && (
                    <div>
                      <span className="text-[#78716C] block uppercase text-[10px] tracking-wider font-bold mb-1">Prep Roadmap</span>
                      <ol className="list-decimal list-inside flex flex-col gap-1.5 mt-1 text-[#57534E] text-xs leading-relaxed">
                        {job.prepRoadmap.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {Array.isArray(job.learningResources) && job.learningResources.length > 0 && (
                    <div>
                      <span className="text-[#78716C] block uppercase text-[10px] tracking-wider font-bold mb-1">Suggested Resources</span>
                      <div className="flex flex-col gap-2 mt-1.5">
                        {job.learningResources.map((res, i) => (
                          <a
                            key={i}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-[#B45309] hover:text-[#78350F] font-bold"
                          >
                            <Link2 className="h-3.5 w-3.5" /> {res.title}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* AI Summary Card */}
            {job.summary && (
              <Card className="flex flex-col gap-4 bg-white border-[#EADBCA]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] border-b border-[#EADBCA] pb-2.5 font-heading">
                  AI Summary
                </h3>
                <p className="text-xs md:text-sm text-[#44403C] leading-relaxed">
                  {job.summary}
                </p>
              </Card>
            )}

            {/* Company Info Card */}
            <Card className="flex flex-col gap-4 bg-white border-[#EADBCA]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] border-b border-[#EADBCA] pb-2.5 font-heading">
                Company Information
              </h3>
              <div className="flex flex-col gap-3 text-xs md:text-sm">
                <div>
                  <span className="text-[#78716C] block font-semibold text-xs">Industry</span>
                  <span className="text-[#1C1917] font-bold">{job.companyIndustry}</span>
                </div>
                <div>
                  <span className="text-[#78716C] block font-semibold text-xs">Company Size</span>
                  <span className="text-[#1C1917] font-bold">{job.companySize}</span>
                </div>
                {job.companyWebsite && job.companyWebsite !== "Not Specified" && (
                  <div>
                    <span className="text-[#78716C] block font-semibold text-xs">Website</span>
                    <a
                      href={job.companyWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#B45309] hover:text-[#78350F] font-bold flex items-center gap-1 mt-0.5"
                    >
                      Visit site <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
                <div>
                  <span className="text-[#78716C] block font-semibold text-xs">Description</span>
                  <p className="text-[#57534E] mt-1 leading-relaxed">{job.companyDescription}</p>
                </div>
                <div>
                  <span className="text-[#78716C] block font-semibold text-xs">Visa Sponsorship</span>
                  <span className="text-[#1C1917] font-bold block mt-0.5">{job.visaSponsorship}</span>
                </div>
                <div>
                  <span className="text-[#78716C] block font-semibold text-xs">Eligible Countries</span>
                  <span className="text-[#1C1917] font-bold block mt-0.5">India Eligible: {job.indiaEligible}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Cover Letter Modal Wrapper */}
      <CoverLetterModal
        isOpen={isCLOpen}
        onClose={() => setIsCLOpen(false)}
        jobId={jobId}
        jobTitle={job.title}
        companyName={job.company}
      />
    </div>
  );
};

export default JobDetails;
