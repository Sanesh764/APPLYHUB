import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import {
  Sparkles,
  ArrowRight,
  Mail,
  Phone,
  Rocket,
  Wand2,
  Clock,
} from "lucide-react";

const Register = () => {
  const [method, setMethod] = useState("email"); // email | phone
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { register, sendPhoneOTP } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!formData.name) {
      setError("Please provide your full name.");
      setLoading(false);
      return;
    }

    if (method === "email") {
      if (!formData.email || !formData.password) {
        setError("Email and password are required.");
        setLoading(false);
        return;
      }

      if (formData.password.length < 8) {
        setError("Password must be at least 8 characters long.");
        setLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match.");
        setLoading(false);
        return;
      }
    } else {
      if (!formData.phone) {
        setError("Phone number is required.");
        setLoading(false);
        return;
      }
    }

    try {
      if (method === "email") {
        const msg = await register(formData.name, formData.email, formData.password);
        setSuccess(msg || "Registration successful! Please check your email to verify.");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        await sendPhoneOTP(formData.phone);
        setSuccess("OTP sent! Redirecting to verification...");
        setTimeout(() => {
          navigate("/verify-otp", {
            state: { phone: formData.phone, name: formData.name, from: "/onboarding" },
          });
        }, 1500);
      }
    } catch (err) {
      const message =
        typeof err === "string"
          ? err
          : err?.response?.data?.message || err?.message || "Registration failed. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex bg-[#FFF4DE] overflow-hidden">
      {/* ===== Left Brand Panel (desktop only) ===== */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden p-12 xl:p-16 bg-[#1C1917] text-[#FFF4DE] border-r border-[#EADBCA]/30">
        <div className="absolute inset-0 bg-warm-grid opacity-15 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#B45309]/15 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-[#D97706]/10 blur-[120px] pointer-events-none" />

        {/* Brand mark */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="inline-flex items-center justify-center p-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md shadow-sm">
            <Sparkles className="h-5 w-5 text-[#F59E0B]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#FFF8ED]">ApplyHub</span>
        </div>

        {/* Headline + feature highlights */}
        <div className="relative z-10 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B45309]/20 border border-[#B45309]/40 text-[#FDE68A] text-xs font-semibold uppercase tracking-wider mb-6">
            Get Started Free
          </div>
          <h2 className="text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight text-[#FFF8ED]">
            Start applying smarter today.
          </h2>
          <p className="mt-4 text-[#DECFC0] text-base leading-relaxed">
            Join thousands of professionals using AI to organize their search, stand out to recruiters, and land interviews sooner.
          </p>

          <ul className="mt-10 flex flex-col gap-5">
            {[
              { icon: Rocket, title: "Set up in minutes", desc: "Create your profile and start discovering vetted roles immediately." },
              { icon: Wand2, title: "Intelligent matching", desc: "ATS compatibility scoring and AI-tailored application letters." },
              { icon: Clock, title: "Save hours weekly", desc: "Streamline tracking stages from applied through accepted offer." },
            ].map((f) => (
              <li key={f.title} className="flex items-start gap-4">
                <div className="mt-0.5 inline-flex items-center justify-center p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
                  <f.icon className="h-5 w-5 text-[#F59E0B]" />
                </div>
                <div>
                  <p className="font-semibold text-[#FFF8ED] text-sm">{f.title}</p>
                  <p className="text-xs text-[#A8A29E] leading-relaxed mt-0.5">{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-[#A8A29E] font-medium">
          © {new Date().getFullYear()} ApplyHub. Career management, elevated.
        </p>
      </div>

      {/* ===== Right Form Panel ===== */}
      <div className="relative flex-1 flex items-center justify-center p-4 md:p-8 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md z-10 py-6">
          {/* Title Brand */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#1C1917] border border-[#292524] mb-4 lg:hidden shadow-md">
              <Sparkles className="h-6 w-6 text-[#F59E0B]" />
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#1C1917] tracking-tight">
              Create an Account
            </h1>
            <p className="text-[#78716C] text-sm mt-2">
              Get started with ApplyHub to elevate your job search.
            </p>
          </div>

          <Card className="p-6 md:p-8">
            {/* Method Selector Tabs */}
            <div className="flex bg-[#F5E8D0]/80 rounded-xl p-1 border border-[#EADBCA] mb-6">
              <button
                type="button"
                onClick={() => {
                  setMethod("email");
                  setError("");
                  setSuccess("");
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  method === "email"
                    ? "bg-white text-[#1C1917] shadow-xs"
                    : "text-[#78716C] hover:text-[#1C1917]"
                }`}
              >
                <Mail className="h-4 w-4" />
                Email Signup
              </button>
              <button
                type="button"
                onClick={() => {
                  setMethod("phone");
                  setError("");
                  setSuccess("");
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  method === "phone"
                    ? "bg-white text-[#1C1917] shadow-xs"
                    : "text-[#78716C] hover:text-[#1C1917]"
                }`}
              >
                <Phone className="h-4 w-4" />
                Phone (OTP)
              </button>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3.5 text-xs md:text-sm mb-6 font-medium">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3.5 text-xs md:text-sm mb-6 font-medium">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                id="name"
                name="name"
                label="Full Name"
                type="text"
                placeholder="Jane Doe"
                value={formData.name}
                onChange={handleInputChange}
                required
              />

              <Input
                id="email"
                name="email"
                label="Email Address"
                type="email"
                placeholder="user@example.com"
                value={formData.email}
                onChange={handleInputChange}
                required
              />

              {method === "phone" && (
                <Input
                  id="phone"
                  name="phone"
                  label="Phone Number"
                  type="tel"
                  placeholder="+91 1234567890"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              )}

              {method === "email" && (
                <>
                  <Input
                    id="password"
                    name="password"
                    label="Password"
                    type="password"
                    placeholder="At least 8 characters"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    label="Confirm Password"
                    type="password"
                    placeholder="••••••••••••"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    required
                  />
                </>
              )}

              <Button type="submit" variant="primary" loading={loading} className="w-full mt-2" iconAfter={<ArrowRight className="h-4 w-4" />}>
                {method === "email" ? "Create Account" : "Initiate Verification"}
              </Button>
            </form>

            {/* Social Signups */}
            <div className="mt-8 flex flex-col gap-5">
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#DECFC0]"></div></div>
                <span className="relative bg-white px-3 text-[11px] text-[#78716C] uppercase tracking-wider font-semibold">Or join with</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => alert("Google signup is configured for production. Please use Email/Phone for local developer preview.")}
                  className="flex items-center justify-center gap-2 py-2.5 border border-[#DECFC0] hover:border-[#1C1917]/30 bg-white hover:bg-[#FAF4EB] rounded-xl transition-all font-semibold text-xs md:text-sm text-[#292524] cursor-pointer shadow-2xs"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => alert("GitHub signup is configured for production. Please use Email/Phone for local developer preview.")}
                  className="flex items-center justify-center gap-2 py-2.5 border border-[#DECFC0] hover:border-[#1C1917]/30 bg-white hover:bg-[#FAF4EB] rounded-xl transition-all font-semibold text-xs md:text-sm text-[#292524] cursor-pointer shadow-2xs"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                  </svg>
                  GitHub
                </button>
              </div>
            </div>
          </Card>

          <div className="text-center mt-6 text-xs md:text-sm text-[#78716C] font-medium">
            Already have an account?{" "}
            <Link to="/login" className="text-[#B45309] hover:text-[#92400E] font-bold transition-all">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
