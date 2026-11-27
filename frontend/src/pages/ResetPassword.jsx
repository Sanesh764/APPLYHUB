import React, { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { KeyRound, ArrowRight } from "lucide-react";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const email = searchParams.get("email");
  const token = searchParams.get("token");

  const [error, setError] = useState(() => (!email || !token ? "Invalid recovery link. Missing email or validation token." : ""));

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !token) {
      setError("Cannot submit. Missing verification context from link.");
      return;
    }

    if (!formData.password) {
      setError("New password is required.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const msg = await resetPassword(email, token, formData.password);
      setSuccess(msg || "Password reset successful! Redirecting to login...");
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);
    } catch (err) {
      const message =
        typeof err === "string"
          ? err
          : err?.response?.data?.message || err?.message || "Password reset failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#FFF4DE] p-4 md:p-8 overflow-hidden text-[#1C1917]">
      <div className="w-full max-w-md z-10 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#1C1917] border border-[#292524] mb-4 shadow-md">
            <KeyRound className="h-6 w-6 text-[#F59E0B]" />
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1C1917] tracking-tight">
            Reset Password
          </h1>
          <p className="text-[#78716C] text-xs md:text-sm mt-2">
            Establish a strong, unique password for your account.
          </p>
        </div>

        <Card className="p-6 md:p-8">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3.5 text-xs md:text-sm mb-6 font-medium">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 text-xs md:text-sm mb-6 font-medium">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Input
              id="password"
              name="password"
              label="New Password"
              type="password"
              placeholder="••••••••••••"
              value={formData.password}
              onChange={handleInputChange}
              required
              disabled={!email || !token}
            />

            <Input
              id="confirmPassword"
              name="confirmPassword"
              label="Confirm New Password"
              type="password"
              placeholder="••••••••••••"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              required
              disabled={!email || !token}
            />

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              className="w-full mt-2"
              disabled={!email || !token}
              iconAfter={<ArrowRight className="h-4 w-4" />}
            >
              Update Password
            </Button>
          </form>
        </Card>

        <div className="text-center mt-6 text-xs md:text-sm text-[#78716C] font-medium">
          Remembered your password?{" "}
          <Link to="/login" className="text-[#B45309] hover:text-[#92400E] font-bold transition-all">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
