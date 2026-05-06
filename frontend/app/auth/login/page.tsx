"use client";

import Link from "next/link";
import type { Route } from "next";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import StatusBanner from "@/components/ui/StatusBanner";
import { requestLoginOtp, verifyLoginOtp } from "@/lib/api";
import { useToast } from "@/components/Toast";
import { toUserMessage } from "@/lib/errors";
import { clearGuestMode, enableGuestMode, setToken, setUserEmail } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = (searchParams.get("next") ?? "/dashboard") as Route;
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState<"credentials" | "verify">("credentials");
  const [otpHint, setOtpHint] = useState<string | null>(null);
  const [formMessage, setFormMessage] = useState<{ variant: "info" | "error" | "warning"; message: string } | null>(
    null,
  );
  const [loading, setLoading] = useState(false);

  async function onSubmitCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormMessage(null);

    if (!email.includes("@")) {
      setFormMessage({ variant: "error", message: "Please enter a valid email address." });
      return;
    }

    if (password.length < 6) {
      setFormMessage({ variant: "error", message: "Password must be at least 6 characters long." });
      return;
    }

    setLoading(true);
    try {
      const response = await requestLoginOtp({ email, password });
      setOtpHint(response.dev_otp ?? null);
      setOtpStep("verify");
      setFormMessage({
        variant: "info",
        message: "OTP sent. Enter it below to complete login.",
      });
    } catch (submitError) {
      console.error(submitError);
      setFormMessage({
        variant: "error",
        message: toUserMessage(
          submitError,
          "Login failed. Please check your credentials or sign up for a new account.",
        ),
      });
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormMessage(null);

    if (!otpCode.trim() || otpCode.trim().length < 4) {
      setFormMessage({ variant: "error", message: "Please enter the OTP code." });
      return;
    }

    setLoading(true);
    try {
      const response = await verifyLoginOtp({ email, otp_code: otpCode.trim() });
      clearGuestMode();
      setToken(response.access_token);
      setUserEmail(email);

      toast.success("Welcome back. Login successful.", "Authentication Success", 3500);
      setTimeout(() => router.push(next), 1000);
    } catch (submitError) {
      console.error(submitError);
      setFormMessage({
        variant: "error",
        message: toUserMessage(
          submitError,
          "Login failed. Please check your credentials or try sending a new OTP.",
        ),
      });
    } finally {
      setLoading(false);
    }
  }

  function continueAsGuest() {
    enableGuestMode();
    toast.info("Guest mode enabled. Some features remain login-protected.", "Guest Mode", 3200);
    router.push("/");
  }

  return (
    <section className="auth-theme">
      <div className="mx-auto max-w-xl px-6 py-12">
        <div className="panel auth-shell">
          <div className="auth-content">
            <h1 className="text-2xl font-bold text-slate-900">Login</h1>
            <p className="mt-2 text-sm text-slate-600">Access your dashboard and saved analysis history.</p>
            {formMessage ? (
              <StatusBanner variant={formMessage.variant} className="mt-4">
                {formMessage.message}
              </StatusBanner>
            ) : null}
            {otpStep === "credentials" ? (
              <form onSubmit={onSubmitCredentials} className="mt-6 grid gap-4">
                <label className="text-sm font-medium text-slate-700">
                  Email
                  <input value={email} onChange={(event) => setEmail(event.target.value)} className="input mt-1" />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Password
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="input mt-1"
                  />
                </label>

                <button type="submit" className="button-primary auth-button" disabled={loading}>
                  {loading ? "Sending OTP..." : "Send OTP"}
                </button>
              </form>
            ) : (
              <form onSubmit={onSubmitOtp} className="mt-6 grid gap-4">
                <p className="text-sm text-slate-600">
                  Enter the OTP sent for <span className="font-semibold">{email}</span>.
                </p>
                {otpHint ? (
                  <StatusBanner variant="warning">
                    Dev OTP: <span className="font-semibold tracking-wider">{otpHint}</span>
                  </StatusBanner>
                ) : null}
                <label className="text-sm font-medium text-slate-700">
                  OTP Code
                  <input
                    value={otpCode}
                    onChange={(event) => setOtpCode(event.target.value)}
                    className="input mt-1 tracking-[0.35em]"
                    maxLength={8}
                  />
                </label>

                <button type="submit" className="button-primary auth-button" disabled={loading}>
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
                <button
                  type="button"
                  className="button-secondary auth-button"
                  onClick={() => {
                    setOtpStep("credentials");
                    setOtpCode("");
                    setOtpHint(null);
                    setFormMessage(null);
                  }}
                  disabled={loading}
                >
                  Back
                </button>
              </form>
            )}

            <p className="mt-4 text-sm text-slate-600">
              New here?{" "}
              <Link href="/auth/signup" className="auth-link font-semibold text-indigo-700">
                Create account
              </Link>
            </p>
            <button type="button" className="button-secondary auth-button mt-3" onClick={continueAsGuest}>
              Continue as guest
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
