import React from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Mail, MapPin, Sparkles } from "lucide-react";
import { personalInfo, socialLinks } from "../../constants/portfolioData";

const currentYear = new Date().getFullYear();
const appVersion = "v1.0.0";

const quickLinks = [
  { label: "Dashboard", to: "/" },
  { label: "Job Search", to: "/jobs" },
  { label: "Tracker", to: "/tracker" },
  { label: "Resumes", to: "/resumes" },
  { label: "Profile", to: "/profile" },
];

const features = [
  "AI Job Matching",
  "Application Tracker",
  "Resume Management",
  "Analytics Dashboard",
];

const socialBadge = {
  github: "GH",
  linkedin: "in",
  twitter: "X",
  leetcode: "LC",
};

const AppFooter = () => {
  const handleSubscribe = (event) => {
    event.preventDefault();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-slate-950 text-slate-400">
      <div className="mx-auto w-full max-w-7xl px-4 py-10 md:px-8">
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
          <section>
            <div className="flex items-center gap-2.5 text-white">
              <div className="rounded-lg border border-blue-500/20 bg-blue-600/10 p-1.5 text-blue-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <p className="text-base font-bold tracking-tight">ApplyHub</p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">{personalInfo.bio}</p>
            <div className="mt-4 space-y-2 text-xs text-slate-400">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-slate-500" />
                <a className="hover:text-slate-200 transition-colors" href={`mailto:${personalInfo.email}`}>
                  {personalInfo.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {personalInfo.location}
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Navigation
            </h3>
            <ul className="mt-3 space-y-2">
              {quickLinks.map((linkItem) => (
                <li key={linkItem.label}>
                  <Link
                    to={linkItem.to}
                    className="text-xs text-slate-400 transition-colors hover:text-white"
                  >
                    {linkItem.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Features
            </h3>
            <ul className="mt-3 space-y-2">
              {features.map((feature) => (
                <li className="text-xs text-slate-400" key={feature}>
                  {feature}
                </li>
              ))}
            </ul>

            <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-200">
              Connect
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {socialLinks.map((social) => {
                const badge = socialBadge[social.icon] || social.name.slice(0, 2).toUpperCase();
                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
                    aria-label={social.name}
                  >
                    <span className="inline-flex h-3.5 min-w-3.5 items-center justify-center text-[10px] font-bold">
                      {badge}
                    </span>
                    {social.name}
                  </a>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Stay Updated
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Get product updates, feature rollouts, and job market release notes.
            </p>
            <form className="mt-3 space-y-2" onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                placeholder="Enter your email"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          </section>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <p>
              Copyright {currentYear} ApplyHub. Built by {personalInfo.name}.
            </p>
            <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-300">
              {appVersion}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a href="#" className="transition-colors hover:text-slate-200">
              Privacy Policy
            </a>
            <a href="#" className="transition-colors hover:text-slate-200">
              Terms of Service
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default AppFooter;
