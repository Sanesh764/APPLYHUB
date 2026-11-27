import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { ShieldCheck, ArrowLeft, RotateCw } from "lucide-react";

const VerifyOTP = () => {
  const [code, setCode] = useState(new Array(6).fill(""));
  const [cooldown, setCooldown] = useState(60);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const inputRefs = useRef([]);
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyPhoneOTP, sendPhoneOTP } = useAuth();

  const phone = location.state?.phone;
  const redirectPath = location.state?.from || "/";

  // Redirect to login if phone is missing in state
  useEffect(() => {
    if (!phone) {
      navigate("/login", { replace: true });
    }
  }, [phone, navigate]);

  // Countdown timer for resending OTP
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleChange = (element, index) => {
    const value = element.value;
    if (isNaN(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    setError("");

    // Move focus to next input if filled
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newCode = [...code];
      newCode[index] = "";
      setCode(newCode);
      setError("");

      // Move focus to previous input on backspace
      if (index > 0) {
        inputRefs.current[index - 1].focus();
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    if (!/^\d{6}$/.test(pasteData)) return;

    const newCode = pasteData.split("");
    setCode(newCode);
    inputRefs.current[5].focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpString = code.join("");
    if (otpString.length !== 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await verifyPhoneOTP(phone, otpString);
      setSuccess("OTP verified! Redirecting to your workspace...");
      setTimeout(() => {
        navigate(redirectPath, { replace: true });
      }, 1000);
    } catch (err) {
      const message =
        typeof err === "string"
          ? err
          : err?.response?.data?.message || err?.message || "OTP verification failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setResending(true);
    setError("");
    setSuccess("");

    try {
      await sendPhoneOTP(phone);
      setSuccess("A new OTP code has been sent to your phone.");
      setCooldown(60);
      setCode(new Array(6).fill(""));
      inputRefs.current[0].focus();
    } catch (err) {
      const message =
        typeof err === "string"
          ? err
          : err?.response?.data?.message || err?.message || "Failed to resend OTP.";
      setError(message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#FFF4DE] p-4 md:p-8 text-[#1C1917]">
      <div className="w-full max-w-lg z-10 py-8">
        <div className="mb-6">
          <button
            onClick={() => navigate("/login")}
            className="inline-flex items-center gap-2 text-xs md:text-sm text-[#78716C] hover:text-[#1C1917] transition-colors cursor-pointer font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </button>
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#1C1917] border border-[#292524] mb-4 shadow-md">
            <ShieldCheck className="h-6 w-6 text-[#F59E0B]" />
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1C1917] tracking-tight">
            Security Verification
          </h1>
          <p className="text-[#78716C] text-xs md:text-sm mt-2">
            We sent a 6-digit verification code to <strong className="text-[#1C1917] font-semibold">{phone}</strong>.
          </p>
        </div>

        <Card className="p-6 md:p-8">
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

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* 6 digits input boxes */}
            <div className="flex justify-between gap-2 md:gap-3">
              {code.map((data, index) => (
                <input
                  key={index}
                  type="text"
                  maxLength="1"
                  ref={(el) => (inputRefs.current[index] = el)}
                  value={data}
                  onChange={(e) => handleChange(e.target, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onPaste={handlePaste}
                  className="w-12 h-12 md:w-14 md:h-14 text-center rounded-xl bg-white border border-[#DECFC0] text-lg md:text-xl font-bold text-[#1C1917] focus:outline-none focus:border-[#1C1917] focus:ring-2 focus:ring-[#1C1917]/10 transition-all shadow-2xs"
                />
              ))}
            </div>

            <Button type="submit" variant="primary" loading={loading} className="w-full mt-2">
              Verify Code
            </Button>
          </form>

          <div className="flex justify-between items-center mt-6 pt-5 border-t border-[#EADBCA]">
            <span className="text-xs md:text-sm text-[#78716C] font-medium">
              Didn't receive code?
            </span>
            <button
              onClick={handleResend}
              disabled={cooldown > 0 || resending}
              className={`inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                cooldown > 0 || resending
                  ? "text-[#A8A29E] cursor-not-allowed"
                  : "text-[#B45309] hover:text-[#92400E]"
              }`}
            >
              <RotateCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
              Resend OTP {cooldown > 0 ? `(${cooldown}s)` : ""}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default VerifyOTP;
