import React from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Mail, MapPin, Sparkles } from "lucide-react";
import { personalInfo, socialLinks } from "../../constants/portfolioData";

const currentYear = new Date().getFullYear();
const appVersion = "v1.0.0";

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "Dashboard", to: "/dashboard" },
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
    <footer className="mt-auto border-t border-[#E5D7BF] bg-[#F7EDD7] text-[#57534E]">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-8">
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
          <section>
            <div className="flex items-center gap-2.5 text-[#1C1917]">
              <div className="rounded-xl border border-[#2C2724] bg-[#1C1917] p-1.5 text-[#FFF4DE] shadow-xs">
                <Sparkles className="h-4 w-4" />
              </div>
              <p className="text-base font-bold tracking-tight font-heading">ApplyHub</p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#57534E]">{personalInfo.bio}</p>
            <div className="mt-4 space-y-2 text-xs text-[#57534E]">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#78716C]" />
                <a className="hover:text-[#1C1917] transition-colors" href={`mailto:${personalInfo.email}`}>
                  {personalInfo.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#78716C]" />
                {personalInfo.location}
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
              Navigation
            </h3>
            <ul className="mt-3 space-y-2">
              {quickLinks.map((linkItem) => (
                <li key={linkItem.label}>
                  <Link
                    to={linkItem.to}
                    className="text-xs text-[#57534E] transition-colors hover:text-[#1C1917] font-medium"
                  >
                    {linkItem.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
              Features
            </h3>
            <ul className="mt-3 space-y-2">
              {features.map((feature) => (
                <li className="text-xs text-[#57534E] font-medium" key={feature}>
                  {feature}
                </li>
              ))}
            </ul>

            <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-[#1C1917]">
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DECFC0] bg-white px-2.5 py-1 text-xs text-[#292524] transition-all hover:border-[#B45309] hover:text-[#B45309] shadow-2xs font-semibold"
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
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
              Stay Updated
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#57534E]">
              Get product updates, feature rollouts, and job market release notes.
            </p>
            <form className="mt-3 space-y-2" onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                placeholder="Enter your email"
                className="w-full rounded-xl border border-[#DECFC0] bg-white px-3.5 py-2 text-xs text-[#1C1917] outline-none placeholder:text-[#A8A29E] focus:border-[#1C1917] focus:ring-2 focus:ring-[#1C1917]/10 transition-all shadow-2xs"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#1C1917] hover:bg-[#2C2724] px-3.5 py-2 text-xs font-semibold text-[#FFF8ED] transition-colors cursor-pointer shadow-xs"
              >
                Subscribe
              </button>
            </form>
          </section>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[#E5D7BF] pt-6 text-xs text-[#78716C] md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <p>
              Copyright {currentYear} ApplyHub. Built by {personalInfo.name}.
            </p>
            <span className="rounded-md border border-[#DECFC0] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#44403C]">
              {appVersion}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a href="#" className="transition-colors hover:text-[#1C1917]">
              Privacy Policy
            </a>
            <a href="#" className="transition-colors hover:text-[#1C1917]">
              Terms of Service
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DECFC0] bg-white px-3 py-1.5 text-xs font-semibold text-[#292524] transition-colors hover:border-[#B45309] hover:text-[#B45309] shadow-2xs cursor-pointer"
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
