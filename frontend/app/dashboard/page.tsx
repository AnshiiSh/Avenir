"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getLatestRun, getRunHistory, getProfile, updateProfile } from "@/lib/api";
import { getUserEmail, isLoggedIn } from "@/lib/session";
import type { RunSummaryResponse, ProfileResponse, ProfileUpdatePayload } from "@/lib/types";
import ProfessionalLoading from "@/components/ProfessionalLoading";
import { AnimatedCounter } from "@/components/AnimatedCharts";
import { useToast } from "@/components/Toast";

/* ────────────── icon helpers (inline SVG to avoid extra deps) ────────────── */
const Icon = ({ d, className = "" }: { d: string; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={`inline-block h-5 w-5 ${className}`}>
    <path d={d} />
  </svg>
);
const ProjectIcon = () => <Icon d="M3 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />;
const InternshipIcon = () => <Icon d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />;
const CourseIcon = () => <Icon d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />;
const ActivityIcon = () => <Icon d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />;
const EditIcon = () => <Icon d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />;
const CheckIcon = () => <Icon d="M20 6L9 17l-5-5" />;
const XIcon = () => <Icon d="M18 6L6 18M6 6l12 12" />;
const PlusIcon = () => <Icon d="M12 5v14M5 12h14" />;
const UserIcon = () => <Icon d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />;
const TrendIcon = () => <Icon d="M23 6l-9.5 9.5-5-5L1 18" />;

/* ─────────── types for the card editing system ─────────── */
type SectionKey = "projects" | "internships" | "course" | "other_activities";

type SectionConfig = {
  key: SectionKey;
  label: string;
  placeholder: string;
  icon: () => JSX.Element;
  gradient: string;
  iconBg: string;
};

const SECTIONS: SectionConfig[] = [
  {
    key: "projects",
    label: "Projects",
    placeholder: "e.g. Built an AI-powered resume analyzer using Python & FastAPI, deployed on AWS…",
    icon: ProjectIcon,
    gradient: "from-violet-500/10 to-purple-500/5",
    iconBg: "bg-violet-100 text-violet-600",
  },
  {
    key: "internships",
    label: "Internships",
    placeholder: "e.g. Software Engineering Intern at Google (Summer 2025) — worked on search ranking…",
    icon: InternshipIcon,
    gradient: "from-blue-500/10 to-cyan-500/5",
    iconBg: "bg-blue-100 text-blue-600",
  },
  {
    key: "course",
    label: "Courses & Education",
    placeholder: "e.g. B.Tech in Computer Science, VIT Vellore (2022–2026); CS50x; Deep Learning Specialization…",
    icon: CourseIcon,
    gradient: "from-amber-500/10 to-orange-500/5",
    iconBg: "bg-amber-100 text-amber-600",
  },
  {
    key: "other_activities",
    label: "Other Activities",
    placeholder: "e.g. Technical lead at college coding club; organized hackathon with 200+ participants…",
    icon: ActivityIcon,
    gradient: "from-emerald-500/10 to-teal-500/5",
    iconBg: "bg-emerald-100 text-emerald-600",
  },
];

/* ─── Utility: parse items from delimited string ─── */
function parseItems(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(/[;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function DashboardPage() {
  const router = useRouter();
  const toast = useToast();

  /* loading / ready state */
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);

  /* resume run data */
  const [latestRun, setLatestRun] = useState<RunSummaryResponse | null>(null);
  const [totalRuns, setTotalRuns] = useState(0);

  /* profile data */
  const [profile, setProfile] = useState<ProfileResponse | null>(null);

  /* editing state for each section */
  const [editing, setEditing] = useState<SectionKey | null>(null);
  const [editValue, setEditValue] = useState("");
  const [saving, setSaving] = useState(false);

  /* profile overview editing */
  const [editingOverview, setEditingOverview] = useState(false);
  const [overviewForm, setOverviewForm] = useState({
    full_name: "",
    profession: "",
    age: "",
    is_working: false,
    seeking_reason: "",
    professional_details: "",
    personal_details: "",
  });

  const loadData = useCallback(async () => {
    setEmail(getUserEmail());
    try {
      const [latest, history, profileData] = await Promise.allSettled([
        getLatestRun(),
        getRunHistory(1, 1),
        getProfile(),
      ]);
      if (latest.status === "fulfilled") setLatestRun(latest.value);
      if (history.status === "fulfilled") setTotalRuns(history.value.total);
      if (profileData.status === "fulfilled") setProfile(profileData.value);
    } catch (error) {
      console.error(error);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/auth/login");
      return;
    }
    void loadData();
  }, [router, loadData]);

  /* ── handlers ── */
  function startEdit(section: SectionKey) {
    setEditing(section);
    setEditValue(profile?.[section] ?? "");
  }
  function cancelEdit() {
    setEditing(null);
    setEditValue("");
  }
  async function saveEdit() {
    if (!editing) return;
    setSaving(true);
    try {
      const payload: ProfileUpdatePayload = { [editing]: editValue || null };
      const updated = await updateProfile(payload);
      setProfile(updated);
      setEditing(null);
      setEditValue("");
      
      const sectionConfig = SECTIONS.find(s => s.key === editing);
      toast.success(
        `${sectionConfig?.label || 'Section'} updated successfully!`,
        "Changes Saved"
      );
    } catch (e) {
      console.error(e);
      toast.error(
        "Failed to save changes. Please try again.",
        "Save Error"
      );
    } finally {
      setSaving(false);
    }
  }
  function startOverviewEdit() {
    setEditingOverview(true);
    setOverviewForm({
      full_name: profile?.full_name ?? "",
      profession: profile?.profession ?? "",
      age: profile?.age?.toString() ?? "",
      is_working: profile?.is_working ?? false,
      seeking_reason: profile?.seeking_reason ?? "",
      professional_details: profile?.professional_details ?? "",
      personal_details: profile?.personal_details ?? "",
    });
  }
  async function saveOverview() {
    setSaving(true);
    try {
      const updated = await updateProfile({
        full_name: overviewForm.full_name || undefined,
        profession: overviewForm.profession || null,
        age: overviewForm.age ? parseInt(overviewForm.age, 10) : null,
        is_working: overviewForm.is_working,
        seeking_reason: overviewForm.seeking_reason || null,
        professional_details: overviewForm.professional_details || null,
        personal_details: overviewForm.personal_details || null,
      });
      setProfile(updated);
      setEditingOverview(false);
      
      toast.success(
        "Profile overview updated successfully!",
        "Profile Updated"
      );
    } catch (e) {
      console.error(e);
      toast.error(
        "Failed to update profile. Please try again.",
        "Update Error"
      );
    } finally {
      setSaving(false);
    }
  }

  /* ─── loading skeleton ─── */
  if (!ready) {
    return (
      <section className="page-shell">
        <div className="space-y-6">
          <ProfessionalLoading type="card" />
          <div className="grid gap-5 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <ProfessionalLoading key={i} type="card" className="h-32" />
            ))}
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2].map((i) => (
              <ProfessionalLoading key={i} type="card" className="h-48" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-shell dashboard-page">
      {/* ── Hero / Profile Overview ── */}
      <div className="dash-hero relative overflow-hidden rounded-2xl p-8 md:p-10">
        <div className="dash-hero-glow dash-hero-glow-1" />
        <div className="dash-hero-glow dash-hero-glow-2" />

        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-5">
            {/* avatar */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md text-white">
              <UserIcon />
            </div>
            <div>
              {!editingOverview ? (
                <>
                  <h1 className="text-2xl font-bold text-white md:text-3xl">
                    {profile?.full_name || "Candidate"}
                  </h1>
                  <p className="mt-1 text-sm text-white/70">{email}</p>
                  {profile?.profession && (
                    <span className="mt-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      {profile.profession}
                    </span>
                  )}
                  {profile?.age && (
                    <span className="ml-2 mt-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      Age {profile.age}
                    </span>
                  )}
                  {profile?.is_working !== undefined && (
                    <span className={`ml-2 mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium backdrop-blur-sm ${profile.is_working ? "bg-emerald-400/20 text-emerald-200" : "bg-amber-400/20 text-amber-200"}`}>
                      {profile.is_working ? "Currently Working" : "Open to Work"}
                    </span>
                  )}
                  {profile?.seeking_reason && (
                    <p className="mt-2 max-w-lg text-sm text-white/60">{profile.seeking_reason}</p>
                  )}
                </>
              ) : (
                /* ── inline overview edit ── */
                <div className="grid gap-3 max-w-lg">
                  <input value={overviewForm.full_name} onChange={(e) => setOverviewForm({ ...overviewForm, full_name: e.target.value })} className="dash-input" placeholder="Full name" />
                  <input value={overviewForm.profession} onChange={(e) => setOverviewForm({ ...overviewForm, profession: e.target.value })} className="dash-input" placeholder="Profession / Title" />
                  <div className="flex gap-3">
                    <input value={overviewForm.age} onChange={(e) => setOverviewForm({ ...overviewForm, age: e.target.value })} className="dash-input w-24" placeholder="Age" type="number" />
                    <label className="flex items-center gap-2 text-sm text-white/80 cursor-pointer select-none">
                      <input type="checkbox" checked={overviewForm.is_working} onChange={(e) => setOverviewForm({ ...overviewForm, is_working: e.target.checked })} className="h-4 w-4 rounded" />
                      Currently working
                    </label>
                  </div>
                  <input value={overviewForm.seeking_reason} onChange={(e) => setOverviewForm({ ...overviewForm, seeking_reason: e.target.value })} className="dash-input" placeholder="Why are you seeking a new role?" />
                  <textarea value={overviewForm.professional_details} onChange={(e) => setOverviewForm({ ...overviewForm, professional_details: e.target.value })} className="dash-input min-h-[60px]" rows={2} placeholder="Professional details / Summary" />
                  <textarea value={overviewForm.personal_details} onChange={(e) => setOverviewForm({ ...overviewForm, personal_details: e.target.value })} className="dash-input min-h-[60px]" rows={2} placeholder="Personal details / Interests" />
                  <div className="flex gap-2 mt-1">
                    <button onClick={saveOverview} disabled={saving} className="dash-save-btn">
                      <CheckIcon /> {saving ? "Saving…" : "Save"}
                    </button>
                    <button onClick={() => setEditingOverview(false)} className="dash-cancel-btn">
                      <XIcon /> Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {!editingOverview && (
            <button onClick={startOverviewEdit} className="dash-edit-hero-btn" aria-label="Edit profile overview">
              <EditIcon /> <span className="hidden sm:inline">Edit Profile</span>
            </button>
          )}
        </div>

        {/* professional / personal details below hero */}
        {!editingOverview && (profile?.professional_details || profile?.personal_details) && (
          <div className="relative z-10 mt-6 grid gap-4 md:grid-cols-2">
            {profile.professional_details && (
              <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-2">Professional Summary</p>
                <p className="text-sm text-white/80 leading-relaxed">{profile.professional_details}</p>
              </div>
            )}
            {profile.personal_details && (
              <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-2">Personal Interests</p>
                <p className="text-sm text-white/80 leading-relaxed">{profile.personal_details}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-4">
        <StatCard
          label="Resume Score"
          value={<AnimatedCounter value={latestRun?.quality_score ?? 0} />}
          sub="Latest analysis"
          href="/resume"
          cta="Re-run analysis"
          accentClass="text-indigo-600"
          progress={latestRun?.quality_score ? (latestRun.quality_score / 100) * 100 : 0}
        />
        <StatCard
          label="Role Matches"
          value={<AnimatedCounter value={latestRun?.top_matches.length ?? 0} />}
          sub={`${totalRuns} saved run${totalRuns !== 1 ? "s" : ""}`}
          href="/matching"
          cta="Open matching"
          accentClass="text-blue-600"
          progress={((latestRun?.top_matches.length ?? 0) / 10) * 100}
        />
        <StatCard
          label="Skill Gaps"
          value="Analyze"
          sub="Compare with target roles"
          href="/skills"
          cta="Start analysis"
          accentClass="text-purple-600"
          progress={0}
        />
        <StatCard
          label="Readiness"
          value="Good"
          sub="Based on profile completeness"
          href="/about"
          cta="See plan"
          accentClass="text-emerald-600"
          progress={75}
        />
      </div>

      {/* ── Professional Details Sections ── */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {SECTIONS.map((sec) => {
          const isEditing = editing === sec.key;
          const items = parseItems(profile?.[sec.key] ?? null);
          const isEmpty = items.length === 0 && !isEditing;
          const IconComp = sec.icon;

          return (
            <div key={sec.key} className={`detail-card bg-gradient-to-br ${sec.gradient}`}>
              {/* card header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${sec.iconBg}`}>
                    <IconComp />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{sec.label}</h2>
                </div>
                {!isEditing && (
                  <button onClick={() => startEdit(sec.key)} className="detail-edit-btn" aria-label={`Edit ${sec.label}`}>
                    {isEmpty ? <><PlusIcon /> Add</> : <><EditIcon /> Edit</>}
                  </button>
                )}
              </div>

              {/* card content */}
              {isEditing ? (
                <div className="grid gap-3">
                  <textarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="input min-h-[100px] text-sm"
                    rows={4}
                    placeholder={sec.placeholder}
                  />
                  <p className="text-xs text-slate-400">Separate entries with semicolons (;) or new lines.</p>
                  <div className="flex gap-2">
                    <button onClick={saveEdit} disabled={saving} className="button-primary text-xs px-3 py-1.5 flex items-center gap-1">
                      <CheckIcon /> {saving ? "Saving…" : "Save"}
                    </button>
                    <button onClick={cancelEdit} className="button-secondary text-xs px-3 py-1.5 flex items-center gap-1">
                      <XIcon /> Cancel
                    </button>
                  </div>
                </div>
              ) : isEmpty ? (
                <button onClick={() => startEdit(sec.key)} className="detail-empty-state">
                  <PlusIcon />
                  <span>Add your {sec.label.toLowerCase()}</span>
                </button>
              ) : (
                <ul className="detail-list">
                  {items.map((item, idx) => (
                    <li key={idx} className="detail-item stagger-in" style={{ animationDelay: `${idx * 60}ms` }}>
                      <span className="detail-bullet" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ── Stat Card Component ── */
function StatCard({
  label,
  value,
  sub,
  href,
  cta,
  accentClass,
  progress
}: {
  label: string;
  value: string | number | React.ReactNode;
  sub: string;
  href: string;
  cta: string;
  accentClass: string;
  progress?: number;
}) {
  return (
    <article className="stat-card panel hover-lift">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-extrabold ${accentClass}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-400">{sub}</p>
      
      {progress !== undefined && (
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div 
              className="progress-bar-animated h-1 rounded-full"
              style={{ width: `${Math.min(progress, 100)}%` }}
            ></div>
          </div>
        </div>
      )}
      
      <Link href={href as any} className={`mt-4 inline-flex items-center gap-1 text-sm font-semibold ${accentClass} transition hover:opacity-80`}>
        <TrendIcon /> {cta}
      </Link>
    </article>
  );
}
