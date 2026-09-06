import React, { useState, useEffect, useRef, useCallback } from "react";
import api from "../services/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { Upload, FileText, CheckCircle2, Trash2, Target, Loader2 } from "lucide-react";

const Resumes = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [targetRoleInput, setTargetRoleInput] = useState("");
  const [reanalyzing, setReanalyzing] = useState(false);

  const fileInputRef = useRef(null);

  const fetchResumes = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/resumes");
      setResumes(res.data.data.resumes);
    } catch {
      setError("Failed to fetch resumes history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processUpload(files[0]);
    }
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      processUpload(files[0]);
    }
  };

  const processUpload = async (file) => {
    // Basic file checks
    const allowedExtensions = ["pdf", "docx", "doc", "txt"];
    const ext = file.name.split(".").pop().toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setError("Invalid file format. Only PDF, DOC, and DOCX are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5MB limit.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("resume", file);

    try {
      await api.post("/resumes", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        },
      });

      setSuccess(`Resume "${file.name}" uploaded and parsed successfully!`);
      fetchResumes();
    } catch (err) {
      setError(err.response?.data?.message || "Resume upload and parsing failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSetActive = async (resumeId) => {
    try {
      await api.post(`/resumes/${resumeId}/active`);
      setSuccess("Active resume updated.");
      fetchResumes();
    } catch {
      setError("Failed to update active resume.");
    }
  };

  const handleDelete = async (resumeId) => {
    if (!window.confirm("Are you sure you want to delete this resume version?")) return;
    try {
      await api.delete(`/resumes/${resumeId}`);
      setSuccess("Resume version removed.");
      fetchResumes();
    } catch {
      setError("Failed to delete resume.");
    }
  };

  const handleReanalyze = async (e, resumeId) => {
    e.preventDefault();
    if (!targetRoleInput.trim()) return;

    setReanalyzing(true);
    setError("");
    setSuccess("");

    try {
      await api.post(`/resumes/${resumeId}/analyze`, { targetRole: targetRoleInput });
      setSuccess(`ATS analysis updated for role: ${targetRoleInput}`);
      setTargetRoleInput("");
      fetchResumes();
    } catch (err) {
      setError(err.response?.data?.message || "Analysis request failed.");
    } finally {
      setReanalyzing(false);
    }
  };

  const activeResume = resumes.find((r) => r.isActive);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 lg:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">Resume Center</h1>
            <p className="text-sm text-slate-400 mt-1">
              Upload your resume versions to extract skills, evaluate ATS compatibility, and tailor for roles.
            </p>
          </div>
          {activeResume && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Active Version:</span>
              <span className="px-2.5 py-1 rounded-md bg-blue-950/60 border border-blue-800/60 text-blue-400 text-xs font-semibold">
                V{activeResume.version} ({activeResume.fileName})
              </span>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-rose-950/40 border border-rose-800/60 text-rose-300 rounded-lg p-3.5 text-sm mb-6 font-medium">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 rounded-lg p-3.5 text-sm mb-6 font-medium">
            {success}
          </div>
        )}

        {/* Top Grid: Drag & Drop + Active Resume ATS Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Upload Area Card */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <Card className="flex flex-col justify-center items-center h-72 min-h-72 border-dashed border-slate-700/80 hover:border-blue-500/50 bg-slate-900/40 hover:bg-slate-900/60 transition-colors relative">
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
                className="absolute inset-0 flex flex-col justify-center items-center cursor-pointer p-6 text-center select-none"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.doc,.txt"
                  className="hidden"
                />

                {uploading ? (
                  <div className="flex flex-col items-center gap-3 w-full px-6">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                    <p className="text-sm font-semibold text-slate-200">Parsing Document...</p>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 font-medium">{uploadProgress}% complete</span>
                  </div>
                ) : (
                  <>
                    <div className="p-3.5 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400 mb-3">
                      <Upload className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-semibold text-white">Upload New Resume</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                      Drag & drop your file here, or browse. Supports PDF, DOCX or TXT up to 5MB.
                    </p>
                  </>
                )}
              </div>
            </Card>

            {/* Custom Scan Form */}
            {activeResume && (
              <Card className="p-5">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
                  <Target className="h-4 w-4 text-blue-400" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Scan Against Specific Role
                  </h3>
                </div>
                <form onSubmit={(e) => handleReanalyze(e, activeResume._id)} className="flex flex-col gap-3">
                  <Input
                    id="targetRoleInput"
                    placeholder="e.g. Senior Fullstack Engineer"
                    value={targetRoleInput}
                    onChange={(e) => setTargetRoleInput(e.target.value)}
                    required
                  />
                  <Button type="submit" variant="secondary" size="md" loading={reanalyzing} className="w-full">
                    Recalculate ATS Compatibility
                  </Button>
                </form>
              </Card>
            )}
          </div>

          {/* Active Resume ATS Metrics */}
          <div className="lg:col-span-2">
            {loading ? (
              <Card className="h-full flex items-center justify-center py-20">
                <Loader2 className="h-7 w-7 animate-spin text-blue-500" />
              </Card>
            ) : !activeResume ? (
              <Card className="h-full flex flex-col items-center justify-center py-16 text-center border-dashed">
                <FileText className="h-12 w-12 text-slate-600 mb-3" />
                <h3 className="text-base font-semibold text-white">No Active Resume Found</h3>
                <p className="text-slate-400 text-xs mt-1 max-w-sm px-4 leading-relaxed">
                  Upload your resume in the dropzone to evaluate keyword compatibility, missing skills, and scoring.
                </p>
              </Card>
            ) : (
              <Card className="h-full p-6 flex flex-col justify-between">
                <div>
                  {/* ATS Header Details */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
                    <div className="flex items-center gap-3.5">
                      <div className="p-2.5 bg-blue-600/10 border border-blue-500/20 text-blue-400 rounded-lg">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white truncate max-w-xs md:max-w-md">
                          {activeResume.fileName}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Version {activeResume.version} • Uploaded {new Date(activeResume.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* ATS Gauge Badge */}
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">ATS Compatibility</span>
                        <span className="text-xs font-semibold text-blue-400 capitalize">
                          {activeResume.atsAnalysis.quality || "Moderate"} Fit
                        </span>
                      </div>
                      <div className="h-12 w-12 rounded-xl bg-blue-950/60 border border-blue-800/60 flex items-center justify-center text-blue-300 font-bold text-lg">
                        {activeResume.atsAnalysis.atsScore}
                      </div>
                    </div>
                  </div>

                  {/* Score breakdown tabs/sections */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Strong Skills */}
                    <div>
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-2">
                        Demonstrated Assets ({activeResume.atsAnalysis.strongSkills?.length || 0})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {activeResume.atsAnalysis.strongSkills.map((s, i) => (
                          <span
                            key={i}
                            className="bg-emerald-950/50 border border-emerald-800/50 text-emerald-400 text-xs px-2.5 py-0.5 rounded font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Missing Skills */}
                    <div>
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-2">
                        Target Skill Gaps ({activeResume.atsAnalysis.missingSkills?.length || 0})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {activeResume.atsAnalysis.missingSkills.map((s, i) => (
                          <span
                            key={i}
                            className="bg-rose-950/50 border border-rose-800/50 text-rose-400 text-xs px-2.5 py-0.5 rounded font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Suggestions */}
                {Array.isArray(activeResume.atsAnalysis.improvementSuggestions) && activeResume.atsAnalysis.improvementSuggestions.length > 0 && (
                  <div className="border-t border-slate-800 pt-4 mt-5">
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-2.5">
                      Optimization Recommendations
                    </span>
                    <ul className="flex flex-col gap-2">
                      {activeResume.atsAnalysis.improvementSuggestions.map((s, i) => (
                        <li key={i} className="flex gap-2 text-xs text-slate-300 leading-relaxed">
                          <CheckCircle2 className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>

        {/* Bottom Panel: Version History */}
        <Card className="p-0 overflow-hidden">
          <div className="border-b border-slate-800 p-5 flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Upload History & Versioning</h3>
            <span className="bg-slate-950 border border-slate-800 text-xs text-slate-400 px-2.5 py-0.5 rounded-full font-medium">
              {resumes.length} total versions
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-5">Version</th>
                  <th className="py-3 px-5">File Name</th>
                  <th className="py-3 px-5">Uploaded</th>
                  <th className="py-3 px-5">ATS Score</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm text-slate-300">
                {resumes.map((resume) => (
                  <tr key={resume._id} className="hover:bg-slate-850/40 transition-colors">
                    <td className="py-3 px-5 text-white font-medium">V{resume.version}</td>
                    <td className="py-3 px-5 truncate max-w-xs font-medium text-slate-200">{resume.fileName}</td>
                    <td className="py-3 px-5 text-xs text-slate-400">
                      {new Date(resume.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-5">
                      <span className="font-semibold text-blue-400">{resume.atsAnalysis?.atsScore || 0}</span>
                    </td>
                    <td className="py-3 px-5">
                      {resume.isActive ? (
                        <span className="inline-flex items-center gap-1 bg-blue-950/60 border border-blue-800/60 text-blue-400 text-xs px-2 py-0.5 rounded font-medium">
                          Active
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetActive(resume._id)}
                          className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                          Mark Active
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <div className="flex justify-end items-center gap-3">
                        <a
                          href={resume.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-slate-400 hover:text-white transition-colors"
                        >
                          View File
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDelete(resume._id)}
                          className="text-slate-500 hover:text-rose-400 transition-colors cursor-pointer p-1"
                          title="Delete version"
                          aria-label="Delete version"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Resumes;
