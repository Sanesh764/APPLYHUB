import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { ShieldAlert, ShieldCheck, Loader2 } from "lucide-react";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const { verifyEmail } = useAuth();
  const [status, setStatus] = useState("verifying"); // verifying | success | error
  const [message, setMessage] = useState("");

  const email = searchParams.get("email");
  const token = searchParams.get("token");

  useEffect(() => {
    const performVerification = async () => {
      if (!email || !token) {
        setStatus("error");
        setMessage("Invalid verification link. Missing email or token.");
        return;
      }

      try {
        const msg = await verifyEmail(email, token);
        setStatus("success");
        setMessage(msg || "Email verified successfully!");
      } catch (error) {
        setStatus("error");
        setMessage(error || "Verification failed. The link may have expired.");
      }
    };

    performVerification();
  }, [email, token, verifyEmail]);

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#FFF4DE] p-4 md:p-8 overflow-hidden text-[#1C1917]">
      <div className="w-full max-w-md z-10 py-8">
        <Card className="text-center p-6 md:p-8">
          {status === "verifying" && (
            <div className="flex flex-col items-center gap-6 py-6">
              <div className="p-4 rounded-2xl bg-[#FAF3E5] border border-[#E5D7BF]">
                <Loader2 className="h-10 w-10 animate-spin text-[#B45309]" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#1C1917] tracking-tight">Verifying Email</h1>
                <p className="text-[#78716C] text-sm mt-2">
                  Please wait while we confirm your email verification link...
                </p>
              </div>
            </div>
          )}

          {status === "success" && (
            <div className="flex flex-col items-center gap-6 py-6">
              <div className="inline-flex p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 shadow-2xs">
                <ShieldCheck className="h-12 w-12" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#1C1917] tracking-tight">Email Verified!</h1>
                <p className="text-[#78716C] text-sm mt-2">{message}</p>
              </div>
              <Link to="/login" className="w-full mt-2">
                <Button variant="primary" className="w-full">
                  Proceed to Login
                </Button>
              </Link>
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-col items-center gap-6 py-6">
              <div className="inline-flex p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 shadow-2xs">
                <ShieldAlert className="h-12 w-12" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#1C1917] tracking-tight">Verification Failed</h1>
                <p className="text-[#78716C] text-sm mt-2">{message}</p>
              </div>
              <div className="w-full flex flex-col gap-3 mt-2">
                <Link to="/login" className="w-full">
                  <Button variant="secondary" className="w-full">
                    Back to Login
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default VerifyEmail;
