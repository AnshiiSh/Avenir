"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import StatusBanner from "@/components/ui/StatusBanner";
import { signUp } from "@/lib/api";
import { useToast } from "@/components/Toast";
import { toUserMessage } from "@/lib/errors";
import { setToken, setUserEmail } from "@/lib/session";

export default function SignUpPage() {
  const router = useRouter();
  const toast = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profession, setProfession] = useState("");
  const [isWorking, setIsWorking] = useState(false);
  const [seekingReason, setSeekingReason] = useState("");
  const [age, setAge] = useState("");
  const [personalDetails, setPersonalDetails] = useState("");
  const [professionalDetails, setProfessionalDetails] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormMessage(null);

    if (fullName.trim().length < 2) {
      setFormMessage("Please enter your full name.");
      return;
    }

    if (!email.includes("@")) {
      setFormMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setFormMessage("Password must be at least 6 characters long.");
      return;
    }

    if (age && (isNaN(Number(age)) || Number(age) < 16 || Number(age) > 100)) {
      setFormMessage("Please enter a valid age between 16 and 100.");
      return;
    }

    setLoading(true);
    try {
      const response = await signUp({
        full_name: fullName,
        email,
        password,
        profession: profession.trim() || undefined,
        is_working: isWorking,
        seeking_reason: seekingReason.trim() || undefined,
        age: age ? Number(age) : undefined,
        personal_details: personalDetails.trim() || undefined,
        professional_details: professionalDetails.trim() || undefined,
      });

      setToken(response.access_token);
      setUserEmail(email);

      toast.success("Account created successfully. Welcome to Avenir.", "Registration Complete", 4500);
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch (submitError) {
      console.error(submitError);
      setFormMessage(
        toUserMessage(submitError, "Sign up failed. This email may already be registered."),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-theme">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <div className="panel auth-shell">
          <div className="auth-content">
            <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
            <p className="mt-2 text-sm text-slate-600">
              Tell us about yourself to get personalized career guidance and opportunities.
            </p>
            {formMessage ? (
              <StatusBanner variant="error" className="mt-4">
                {formMessage}
              </StatusBanner>
            ) : null}

            <form onSubmit={onSubmit} className="mt-6 space-y-6">
              <div>
                <h3 className="mb-4 text-lg font-semibold text-slate-800">Basic Information</h3>
                <div className="grid gap-4">
                  <label className="text-sm font-medium text-slate-700">
                    Full name
                    <input value={fullName} onChange={(event) => setFullName(event.target.value)} className="input mt-1" />
                  </label>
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
                  <label className="text-sm font-medium text-slate-700">
                    Age (optional)
                    <input
                      type="number"
                      value={age}
                      onChange={(event) => setAge(event.target.value)}
                      className="input mt-1"
                      placeholder="e.g., 25"
                      min="16"
                      max="100"
                    />
                  </label>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-semibold text-slate-800">Professional Information</h3>
                <div className="grid gap-4">
                  <label className="text-sm font-medium text-slate-700">
                    Profession (optional)
                    <input
                      value={profession}
                      onChange={(event) => setProfession(event.target.value)}
                      className="input mt-1"
                      placeholder="e.g., Software Engineer, Designer, Student"
                    />
                  </label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="isWorking"
                      checked={isWorking}
                      onChange={(event) => setIsWorking(event.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <label htmlFor="isWorking" className="text-sm font-medium text-slate-700">
                      Currently working
                    </label>
                  </div>
                  <label className="text-sm font-medium text-slate-700">
                    Why are you seeking our services? (optional)
                    <textarea
                      value={seekingReason}
                      onChange={(event) => setSeekingReason(event.target.value)}
                      className="input mt-1"
                      rows={3}
                      placeholder="Tell us what you're looking for - career change, skill development, job search, etc."
                    />
                  </label>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-semibold text-slate-800">Additional Details</h3>
                <div className="grid gap-4">
                  <label className="text-sm font-medium text-slate-700">
                    Personal details (optional)
                    <textarea
                      value={personalDetails}
                      onChange={(event) => setPersonalDetails(event.target.value)}
                      className="input mt-1"
                      rows={3}
                      placeholder="Any personal information you'd like to share - interests, hobbies, background, etc."
                    />
                  </label>
                  <label className="text-sm font-medium text-slate-700">
                    Professional details (optional)
                    <textarea
                      value={professionalDetails}
                      onChange={(event) => setProfessionalDetails(event.target.value)}
                      className="input mt-1"
                      rows={3}
                      placeholder="Professional background, experience, skills, career goals, etc."
                    />
                  </label>
                </div>
              </div>

              <button type="submit" className="button-primary auth-button w-full" disabled={loading}>
                {loading ? "Creating..." : "Create account"}
              </button>
            </form>

            <p className="mt-4 text-sm text-slate-600">
              Already registered?{" "}
              <Link href="/auth/login" className="auth-link font-semibold text-indigo-700">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
