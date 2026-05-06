"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const PROMPT_KEY = "avenir_security_prompt_seen_at";
const SHOW_DELAY_MIN_MS = 12000;
const SHOW_DELAY_MAX_MS = 15000;
const PROMPT_TTL_MS = 24 * 60 * 60 * 1000;

function shouldShowPrompt(): boolean {
  if (typeof window === "undefined") return false;
  const lastSeenRaw = window.localStorage.getItem(PROMPT_KEY);
  if (!lastSeenRaw) return true;
  const lastSeen = Number(lastSeenRaw);
  if (Number.isNaN(lastSeen)) return true;
  return Date.now() - lastSeen >= PROMPT_TTL_MS;
}

export default function DelayedSecurityPrompt() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!shouldShowPrompt()) return;
    const delay = SHOW_DELAY_MIN_MS + Math.floor(Math.random() * (SHOW_DELAY_MAX_MS - SHOW_DELAY_MIN_MS + 1));
    const timer = window.setTimeout(() => setVisible(true), delay);
    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = () => {
    window.localStorage.setItem(PROMPT_KEY, String(Date.now()));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-bold text-slate-900">Secure Sign-In Recommended</h3>
        <p className="mt-2 text-sm text-slate-600">
          Enable OTP verification during login to protect access to your profile and data features.
        </p>
        <div className="mt-5 flex gap-2">
          <Link href="/auth/login" className="button-primary px-4 py-2 text-sm">
            Go To Login
          </Link>
          <button type="button" className="button-secondary px-4 py-2 text-sm" onClick={dismiss}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
