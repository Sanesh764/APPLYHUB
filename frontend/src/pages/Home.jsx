import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import AppFooter from "../components/layout/AppFooter";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import {
  Sparkles,
  ArrowRight,
  Search,
  Briefcase,
  CheckSquare,
  FileText,
  Target,
  ShieldCheck,
  TrendingUp,
  SlidersHorizontal,
  ChevronRight,
  Star,
  CheckCircle2,
  Clock,
  Layers,
  Award,
  Zap,
  Lock,
  Compass,
} from "lucide-react";

const Home = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Hero Quick Search State
  const [searchRole, setSearchRole] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [searchWorkMode, setSearchWorkMode] = useState("all");

  // Interactive Feature Showcase Tab
  const [activeTab, setActiveTab] = useState("discovery");

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchRole.trim()) params.append("keyword", searchRole.trim());
    if (searchLocation.trim()) params.append("location", searchLocation.trim());
    if (searchWorkMode !== "all") params.append("workMode", searchWorkMode);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#FFF4DE] text-[#1C1917] flex flex-col selection:bg-[#FDE68A] selection:text-[#1C1917]">
      {/* ===== Public & Authenticated Header ===== */}
      <header className="sticky top-0 z-50 border-b border-[#EADBCA] bg-[#FFF4DE]/90 backdrop-blur-md px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
          {/* Brand Mark */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="p-2 rounded-xl bg-[#1C1917] text-[#FFF4DE] shadow-xs group-hover:scale-105 transition-transform">
              <Sparkles className="h-4.5 w-4.5 text-[#F59E0B]" />
            </div>
            <span className="font-heading font-extrabold text-xl tracking-tight text-[#1C1917]">
              ApplyHub
            </span>
          </Link>

          {/* Quick Nav Anchor Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#57534E]">
            <a href="#features" className="hover:text-[#1C1917] transition-colors">
              Platform Features
            </a>
            <a href="#how-it-works" className="hover:text-[#1C1917] transition-colors">
              How It Works
            </a>
            <a href="#preview" className="hover:text-[#1C1917] transition-colors">
              Interactive Preview
            </a>
            <a href="#faq" className="hover:text-[#1C1917] transition-colors">
              FAQ
            </a>
            <Link to="/jobs" className="hover:text-[#1C1917] transition-colors flex items-center gap-1 text-[#B45309]">
              <Compass className="h-3.5 w-3.5" />
              Find Jobs
            </Link>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-block text-xs text-[#57534E] font-medium bg-[#FAF0DA] px-2.5 py-1 rounded-lg border border-[#EADBCA]">
                  {user?.name || "Active Session"}
                </span>
                <Link to="/dashboard">
                  <Button variant="primary" size="sm" iconAfter={<ArrowRight className="h-3.5 w-3.5" />}>
                    Dashboard
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm" iconAfter={<ArrowRight className="h-3.5 w-3.5" />}>
                    Get Started Free
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ===== Hero Section ===== */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 px-4 md:px-8 overflow-hidden">
        {/* Subtle decorative grid */}
        <div className="absolute inset-0 bg-warm-grid opacity-25 pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF3E5] border border-[#E5D7BF] text-[#B45309] text-xs font-semibold uppercase tracking-wider mb-6 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" />
            Next-Gen Career Intelligence & Job Finding Platform
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#1C1917] tracking-tight leading-[1.12]">
            Land Your Next Role With <br className="hidden sm:inline" />
            <span className="relative inline-block text-[#B45309]">
              Clarity, Speed & Confidence.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg md:text-xl text-[#57534E] max-w-2xl mx-auto leading-relaxed">
            ApplyHub unifies intelligent job discovery, ATS resume scoring, a multi-stage application pipeline, and AI-tailored cover letters in one focused workspace.
          </p>

          {/* Quick Search Card */}
          <div className="mt-10 max-w-4xl mx-auto bg-white border border-[#DECFC0] rounded-2xl p-3 md:p-4 shadow-sm">
            <form onSubmit={handleHeroSearch} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5 relative">
                <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C]" />
                <input
                  type="text"
                  placeholder="Job title, keywords, or role (e.g. React Engineer)"
                  value={searchRole}
                  onChange={(e) => setSearchRole(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-[#FAF4EB]/60 border border-[#EADBCA] rounded-xl text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#1C1917] transition-all font-medium"
                />
              </div>

              <div className="md:col-span-3 relative">
                <Briefcase className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C]" />
                <input
                  type="text"
                  placeholder="Location or city"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-[#FAF4EB]/60 border border-[#EADBCA] rounded-xl text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#1C1917] transition-all font-medium"
                />
              </div>

              <div className="md:col-span-2 relative">
                <select
                  value={searchWorkMode}
                  onChange={(e) => setSearchWorkMode(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FAF4EB]/60 border border-[#EADBCA] rounded-xl text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917] transition-all font-medium cursor-pointer"
                >
                  <option value="all">Any Mode</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">Onsite</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <Button type="submit" variant="primary" className="w-full py-2.5 justify-center">
                  Search Jobs
                </Button>
              </div>
            </form>
          </div>

          {/* Social Proof & Key Metric Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[#57534E]">
            <span className="inline-flex items-center gap-1.5 bg-[#FAF0DA] px-3 py-1 rounded-full border border-[#EADBCA]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#047857]" />
              Real-time ATS Resume Parser
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#FAF0DA] px-3 py-1 rounded-full border border-[#EADBCA]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#047857]" />
              Visual Kanban Pipeline
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#FAF0DA] px-3 py-1 rounded-full border border-[#EADBCA]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#047857]" />
              AI Tailored Cover Letters
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#FAF0DA] px-3 py-1 rounded-full border border-[#EADBCA]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#047857]" />
              Zero AI Clutter / 100% Privacy
            </span>
          </div>
        </div>
      </section>

      {/* ===== Platform Metric Highlights Strip ===== */}
      <section className="border-y border-[#EADBCA] bg-[#FAF3E5] py-8 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div className="p-4">
            <p className="text-3xl md:text-4xl font-extrabold text-[#1C1917] tracking-tight">85%+</p>
            <p className="text-xs md:text-sm text-[#78716C] mt-1 font-medium">Average ATS Readiness Boost</p>
          </div>
          <div className="p-4">
            <p className="text-3xl md:text-4xl font-extrabold text-[#1C1917] tracking-tight">4.2x</p>
            <p className="text-xs md:text-sm text-[#78716C] mt-1 font-medium">Faster Application Workflow</p>
          </div>
          <div className="p-4">
            <p className="text-3xl md:text-4xl font-extrabold text-[#1C1917] tracking-tight">5 Stages</p>
            <p className="text-xs md:text-sm text-[#78716C] mt-1 font-medium">Structured Pipeline Tracking</p>
          </div>
          <div className="p-4">
            <p className="text-3xl md:text-4xl font-extrabold text-[#1C1917] tracking-tight">&lt; 15s</p>
            <p className="text-xs md:text-sm text-[#78716C] mt-1 font-medium">AI Cover Letter Drafts</p>
          </div>
        </div>
      </section>

      {/* ===== Interactive Feature Preview Section ===== */}
      <section id="preview" className="py-20 md:py-28 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF3E5] border border-[#E5D7BF] text-[#B45309] text-xs font-semibold uppercase tracking-wider mb-4">
            <Layers className="h-3.5 w-3.5" />
            Interactive Workspace Preview
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#1C1917] tracking-tight">
            Designed for High-Performing Job Seekers
          </h2>
          <p className="text-[#57534E] text-base mt-3">
            Explore how each core module of ApplyHub elevates your day-to-day job search.
          </p>

          {/* Interactive Feature Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mt-8 bg-[#FAF3E5] p-1.5 rounded-2xl border border-[#DECFC0] max-w-xl mx-auto">
            {[
              { id: "discovery", label: "Job Discovery", icon: Search },
              { id: "tracker", label: "Kanban Tracker", icon: CheckSquare },
              { id: "ats", label: "ATS Resume Scorer", icon: FileText },
              { id: "coverLetter", label: "AI Cover Letters", icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-white text-[#1C1917] shadow-xs"
                      : "text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-[#B45309]" : "text-[#78716C]"}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Preview Showcase Display */}
        <div className="bg-white border border-[#DECFC0] rounded-3xl p-6 md:p-10 shadow-sm transition-all">
          {activeTab === "discovery" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Feature 01</span>
                <h3 className="text-2xl font-extrabold text-[#1C1917]">
                  Curated Job Search with AI Match Scoring
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Discover verified opportunities tailored to your preferred titles, experience level, and work mode. Every listing provides an instant compatibility score and clear rationale explaining why you fit.
                </p>
                <ul className="space-y-2 mt-2 text-xs font-semibold text-[#292524]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Real-time ATS alignment rating (0–100%)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Explicit compensation and benefits transparency
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Instant 1-click stage save to application pipeline
                  </li>
                </ul>
                <div className="pt-2">
                  <Link to="/jobs">
                    <Button variant="primary" size="sm" iconAfter={<ArrowRight className="h-4 w-4" />}>
                      Explore Job Listings
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#FFF4DE] border border-[#EADBCA] rounded-2xl p-5 shadow-2xs">
                {/* Mock Job Card */}
                <div className="bg-white border border-[#EADBCA] rounded-xl p-5 shadow-2xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-[#B45309] uppercase tracking-wide">Stripe</span>
                      <h4 className="text-lg font-bold text-[#1C1917]">Staff Frontend Architect</h4>
                      <p className="text-xs text-[#78716C] mt-0.5">Remote • San Francisco, CA • Full-time</p>
                    </div>
                    <span className="inline-flex items-center gap-1 bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold px-2.5 py-1 rounded-full">
                      <Sparkles className="h-3 w-3" /> 94% Match
                    </span>
                  </div>

                  <div className="mt-4 p-3 rounded-lg bg-[#FAF3E5] border border-[#E5D7BF] text-xs text-[#57534E]">
                    <strong className="text-[#1C1917]">AI Match Rationale:</strong> Your 6+ years in React, TypeScript, and micro-frontend design closely aligns with this role’s infrastructure scope.
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F2E5D0]">
                    <span className="text-xs font-bold text-[#1C1917]">$180,000 – $220,000 / year</span>
                    <div className="flex gap-2">
                      <span className="text-xs bg-[#FAF0DA] px-2 py-1 rounded-md text-[#57534E] font-medium">React</span>
                      <span className="text-xs bg-[#FAF0DA] px-2 py-1 rounded-md text-[#57534E] font-medium">TypeScript</span>
                      <span className="text-xs bg-[#FAF0DA] px-2 py-1 rounded-md text-[#57534E] font-medium">Architecture</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "tracker" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Feature 02</span>
                <h3 className="text-2xl font-extrabold text-[#1C1917]">
                  Multi-Stage Kanban Pipeline
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Never let a promising application fall through the cracks. Organize your entire search pipeline across 5 standardized stages with milestone shift buttons, personal notes, and interview tracking.
                </p>
                <ul className="space-y-2 mt-2 text-xs font-semibold text-[#292524]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Saved, Applied, Interviewing, Offered, Rejected
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Interactive stage shift arrows with timestamp logging
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Real-time search and company filtering in pipeline
                  </li>
                </ul>
                <div className="pt-2">
                  <Link to="/tracker">
                    <Button variant="primary" size="sm" iconAfter={<ArrowRight className="h-4 w-4" />}>
                      View Application Tracker
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#FFF4DE] border border-[#EADBCA] rounded-2xl p-5 shadow-2xs">
                {/* Mock Kanban Columns */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#FAF0DA]/90 border border-[#EADBCA] rounded-xl p-3">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-bold text-[#1C1917]">Interviewing</span>
                      <span className="text-[10px] bg-white px-2 py-0.5 rounded-full font-bold text-[#1C1917] border border-[#DECFC0]">2</span>
                    </div>
                    <div className="space-y-2">
                      <div className="bg-white border border-[#EADBCA] rounded-lg p-2.5 shadow-2xs">
                        <span className="text-[10px] font-bold text-[#B45309]">Figma</span>
                        <p className="text-xs font-bold text-[#1C1917]">Design Systems Lead</p>
                        <p className="text-[10px] text-[#78716C] mt-1">Round 2: Technical Deep Dive</p>
                      </div>
                      <div className="bg-white border border-[#EADBCA] rounded-lg p-2.5 shadow-2xs">
                        <span className="text-[10px] font-bold text-[#B45309]">Vercel</span>
                        <p className="text-xs font-bold text-[#1C1917]">Senior Fullstack Engineer</p>
                        <p className="text-[10px] text-[#78716C] mt-1">Hiring Manager Chat • Tomorrow</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#FAF0DA]/90 border border-[#EADBCA] rounded-xl p-3">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-bold text-[#047857]">Offers Received</span>
                      <span className="text-[10px] bg-white px-2 py-0.5 rounded-full font-bold text-[#047857] border border-[#A7F3D0]">1</span>
                    </div>
                    <div className="bg-white border border-[#A7F3D0] rounded-lg p-2.5 shadow-2xs">
                      <span className="text-[10px] font-bold text-[#047857]">Linear</span>
                      <p className="text-xs font-bold text-[#1C1917]">Staff Product Engineer</p>
                      <p className="text-[10px] font-semibold text-[#047857] mt-1">$195,000 + Equity</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "ats" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Feature 03</span>
                <h3 className="text-2xl font-extrabold text-[#1C1917]">
                  Real-Time ATS Resume Scanner
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Upload your resume in PDF, DOCX, or text format to get an instant ATS scoring breakdown. Identify demonstrated strengths, critical missing skills, and prioritized suggestions before applying.
                </p>
                <ul className="space-y-2 mt-2 text-xs font-semibold text-[#292524]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Instant 0–100 ATS Compatibility Gauge
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Detected strengths vs skill gap checklists
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Resume version history with active toggle
                  </li>
                </ul>
                <div className="pt-2">
                  <Link to="/resumes">
                    <Button variant="primary" size="sm" iconAfter={<ArrowRight className="h-4 w-4" />}>
                      Manage Resumes
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#FFF4DE] border border-[#EADBCA] rounded-2xl p-5 shadow-2xs">
                {/* Mock ATS Meter Card */}
                <div className="bg-white border border-[#EADBCA] rounded-xl p-5">
                  <div className="flex items-center justify-between pb-4 border-b border-[#F2E5D0]">
                    <div>
                      <h4 className="text-sm font-bold text-[#1C1917]">Software_Engineer_2026.pdf</h4>
                      <p className="text-[11px] text-[#78716C]">Analyzed against modern ATS benchmarks</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-extrabold text-[#047857]">88%</span>
                      <p className="text-[10px] text-[#78716C] font-semibold">ATS Score</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-bold text-[#1C1917] mb-2">Demonstrated Assets</p>
                      <div className="flex flex-wrap gap-1">
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold">Node.js</span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold">PostgreSQL</span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold">System Design</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1C1917] mb-2">Recommended Additions</p>
                      <div className="flex flex-wrap gap-1">
                        <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-semibold">GraphQL</span>
                        <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-semibold">Kubernetes</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "coverLetter" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Feature 04</span>
                <h3 className="text-2xl font-extrabold text-[#1C1917]">
                  Tailored AI Cover Letter Studio
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Generate tailored, role-specific cover letters aligned with the exact requirements of any saved job. Edit inline in a clean workspace and export directly to TXT or print formatted PDFs.
                </p>
                <ul className="space-y-2 mt-2 text-xs font-semibold text-[#292524]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Context-calibrated to company and job description
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    Full editing capability in custom monospace editor
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                    One-click TXT export and PDF printer
                  </li>
                </ul>
                <div className="pt-2">
                  <Link to="/jobs">
                    <Button variant="primary" size="sm" iconAfter={<ArrowRight className="h-4 w-4" />}>
                      Try With A Job
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#FFF4DE] border border-[#EADBCA] rounded-2xl p-5 shadow-2xs">
                {/* Mock Cover Letter Card */}
                <div className="bg-white border border-[#EADBCA] rounded-xl p-5 font-mono text-[11px] text-[#57534E] leading-relaxed">
                  <p className="text-[#1C1917] font-bold">Dear Hiring Team at Stripe,</p>
                  <p className="mt-2">
                    I am writing to express my strong interest in the Staff Frontend Architect position. With over six years designing resilient web applications and leading design systems, I have consistently driven measurable performance improvements...
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#F2E5D0] flex justify-between items-center font-sans">
                    <span className="text-xs text-[#78716C]">Generated in 1.4s</span>
                    <span className="text-xs font-bold text-[#B45309] bg-[#FAF3E5] px-2.5 py-1 rounded-md border border-[#E5D7BF]">
                      Ready to Export
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===== All Features Grid Section ===== */}
      <section id="features" className="border-t border-[#EADBCA] bg-[#FAF3E5]/60 py-20 md:py-28 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B45309] bg-[#FFF4DE] px-3 py-1 rounded-full border border-[#E5D7BF]">
              Complete Feature Suite
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#1C1917] tracking-tight mt-4">
              Everything You Need To Control Your Career
            </h2>
            <p className="text-[#57534E] text-base mt-2">
              ApplyHub provides a cohesive suite of tools built specifically for modern job seekers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <Card className="p-6 md:p-8 flex flex-col justify-between hover:border-[#1C1917]/25 transition-colors">
              <div>
                <div className="p-3 rounded-xl bg-[#FAF0DA] text-[#B45309] w-fit mb-5 border border-[#EADBCA]">
                  <Search className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#1C1917]">Intelligent Job Discovery</h3>
                <p className="text-xs md:text-sm text-[#57534E] mt-2 leading-relaxed">
                  Filter verified roles by keywords, location, and work mode. Every listing features an instant AI match score and clear rationale explaining your fit.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#F2E5D0]">
                <Link to="/jobs" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:text-[#92400E]">
                  Find Opportunities <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>

            {/* Feature 2 */}
            <Card className="p-6 md:p-8 flex flex-col justify-between hover:border-[#1C1917]/25 transition-colors">
              <div>
                <div className="p-3 rounded-xl bg-[#FAF0DA] text-[#B45309] w-fit mb-5 border border-[#EADBCA]">
                  <CheckSquare className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#1C1917]">Visual Kanban Tracker</h3>
                <p className="text-xs md:text-sm text-[#57534E] mt-2 leading-relaxed">
                  Track jobs from Saved to Offer across 5 intuitive columns. Maintain custom notes, contact information, and shift stages with single-click ease.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#F2E5D0]">
                <Link to="/tracker" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:text-[#92400E]">
                  Open Pipeline Tracker <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>

            {/* Feature 3 */}
            <Card className="p-6 md:p-8 flex flex-col justify-between hover:border-[#1C1917]/25 transition-colors">
              <div>
                <div className="p-3 rounded-xl bg-[#FAF0DA] text-[#B45309] w-fit mb-5 border border-[#EADBCA]">
                  <FileText className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#1C1917]">ATS Resume Analysis</h3>
                <p className="text-xs md:text-sm text-[#57534E] mt-2 leading-relaxed">
                  Upload resumes to test against applicant tracking system criteria. View detected keywords, skills gaps, and checklist recommendations.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#F2E5D0]">
                <Link to="/resumes" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:text-[#92400E]">
                  Upload & Analyze <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>

            {/* Feature 4 */}
            <Card className="p-6 md:p-8 flex flex-col justify-between hover:border-[#1C1917]/25 transition-colors">
              <div>
                <div className="p-3 rounded-xl bg-[#FAF0DA] text-[#B45309] w-fit mb-5 border border-[#EADBCA]">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#1C1917]">AI Cover Letter Studio</h3>
                <p className="text-xs md:text-sm text-[#57534E] mt-2 leading-relaxed">
                  Generate tailored cover letters in seconds that align your background with employer requirements. Edit in real time and export to TXT or PDF.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#F2E5D0]">
                <span className="text-xs font-bold text-[#78716C]">Included on all listings</span>
              </div>
            </Card>

            {/* Feature 5 */}
            <Card className="p-6 md:p-8 flex flex-col justify-between hover:border-[#1C1917]/25 transition-colors">
              <div>
                <div className="p-3 rounded-xl bg-[#FAF0DA] text-[#B45309] w-fit mb-5 border border-[#EADBCA]">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#1C1917]">Career Analytics & Velocity</h3>
                <p className="text-xs md:text-sm text-[#57534E] mt-2 leading-relaxed">
                  Track your weekly application speed, response distribution, active offers, and conversion rates through interactive timeline and pie charts.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#F2E5D0]">
                <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:text-[#92400E]">
                  View Dashboard <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>

            {/* Feature 6 */}
            <Card className="p-6 md:p-8 flex flex-col justify-between hover:border-[#1C1917]/25 transition-colors">
              <div>
                <div className="p-3 rounded-xl bg-[#FAF0DA] text-[#B45309] w-fit mb-5 border border-[#EADBCA]">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#1C1917]">Enterprise Security & Auth</h3>
                <p className="text-xs md:text-sm text-[#57534E] mt-2 leading-relaxed">
                  Multi-auth support with Email/Password and Phone OTP. Active session management with device identification and immediate revocation.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#F2E5D0]">
                <Link to="/profile" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:text-[#92400E]">
                  Security Settings <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ===== How It Works Section ===== */}
      <section id="how-it-works" className="py-20 md:py-28 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B45309] bg-[#FAF3E5] px-3 py-1 rounded-full border border-[#E5D7BF]">
            Streamlined Workflow
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#1C1917] tracking-tight mt-4">
            How ApplyHub Accelerates Your Search
          </h2>
          <p className="text-[#57534E] text-base mt-2">
            Four simple steps from discovering your dream job to receiving competitive offers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {[
            {
              step: "01",
              title: "Upload & Calibrate",
              desc: "Upload your resume and set preferred roles, target salary, and remote or hybrid preferences.",
            },
            {
              step: "02",
              title: "Discover With AI",
              desc: "Explore verified opportunities scored by our ATS algorithm with customized match rationale.",
            },
            {
              step: "03",
              title: "Draft Tailored Letters",
              desc: "Create bespoke cover letters that directly reflect the employer's exact technical criteria.",
            },
            {
              step: "04",
              title: "Track Until Offer",
              desc: "Manage stages in the Kanban pipeline from initial submission to final interview and offer.",
            },
          ].map((item, idx) => (
            <div key={idx} className="bg-white border border-[#DECFC0] rounded-2xl p-6 relative flex flex-col justify-between shadow-2xs">
              <div>
                <span className="text-2xl font-black text-[#B45309]/30 font-heading">{item.step}</span>
                <h3 className="text-base font-bold text-[#1C1917] mt-3">{item.title}</h3>
                <p className="text-xs md:text-sm text-[#57534E] mt-2 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Frequently Asked Questions (FAQ) ===== */}
      <section id="faq" className="border-t border-[#EADBCA] bg-[#FAF3E5]/60 py-20 md:py-28 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B45309] bg-[#FFF4DE] px-3 py-1 rounded-full border border-[#E5D7BF]">
              Got Questions?
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#1C1917] tracking-tight mt-4">
              Frequently Asked Questions
            </h2>
            <p className="text-[#57534E] text-base mt-2">
              Everything you need to know about ApplyHub's career tools.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "How does the ATS match score work?",
                a: "Our ATS parser analyzes your active resume against the job description requirements, factoring in technical skills, experience depth, title relevance, and keyword distribution to calculate a compatibility rating from 0 to 100%.",
              },
              {
                q: "Can I customize the AI-generated cover letters?",
                a: "Yes, absolutely! The Cover Letter Studio provides a live monospace editor where you can personalize tone, add specific project anecdotes, or tweak paragraphs before exporting to TXT or printing to PDF.",
              },
              {
                q: "Is my personal data and resume secure?",
                a: "Yes. ApplyHub enforces strict user-isolated database storage, credential encryption, JWT authorization, and multi-device session verification. We never sell your data to third parties.",
              },
              {
                q: "Can I track applications I made outside of ApplyHub?",
                a: "Yes. The Application Tracker allows you to manually create, edit, or shift application cards across any stage from initial outreach to accepted offers.",
              },
            ].map((faq, i) => (
              <Card key={i} className="p-6">
                <h3 className="text-sm md:text-base font-bold text-[#1C1917]">{faq.q}</h3>
                <p className="text-xs md:text-sm text-[#57534E] mt-2 leading-relaxed">{faq.a}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Final Call to Action ===== */}
      <section className="py-20 px-4 md:px-8 bg-[#1C1917] text-[#FFF4DE] relative overflow-hidden">
        <div className="absolute inset-0 bg-warm-grid opacity-15 pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#F59E0B] text-xs font-semibold uppercase tracking-wider mb-6">
            <Zap className="h-3.5 w-3.5" /> Start Your Accelerated Search
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#FFF8ED] tracking-tight leading-tight">
            Take Control Of Your Job Applications Today.
          </h2>
          <p className="mt-4 text-[#DECFC0] text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Join thousands using ApplyHub to streamline their applications, optimize resumes for ATS, and stay organized through every interview stage.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button
                variant="primary"
                size="lg"
                className="bg-[#B45309] hover:bg-[#92400E] text-white border-transparent"
                iconAfter={<ArrowRight className="h-4 w-4" />}
              >
                Create Free Account
              </Button>
            </Link>
            <Link to="/jobs">
              <Button
                variant="secondary"
                size="lg"
                className="bg-white/10 hover:bg-white/15 text-[#FFF8ED] border-white/20"
              >
                Browse Open Roles
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <AppFooter />
    </div>
  );
};

export default Home;
