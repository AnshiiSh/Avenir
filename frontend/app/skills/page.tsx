"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ActionGroup from "@/components/ui/ActionGroup";
import PageHeader from "@/components/ui/PageHeader";
import StatusBanner from "@/components/ui/StatusBanner";
import SurfaceCard from "@/components/ui/SurfaceCard";
import { analyzeSkillGap, getAvailableRoles } from "@/lib/api";
import { isLoggedIn } from "@/lib/session";
import type { SkillAnalysisRequest, SkillGapAnalysis } from "@/lib/types";

const Icon = ({ d, className = "" }: { d: string; className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`inline-block h-5 w-5 ${className}`}
  >
    <path d={d} />
  </svg>
);

const TargetIcon = () => <Icon d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />;
const TrendIcon = () => <Icon d="M23 6l-9.5 9.5-5-5L1 18" />;
const BookIcon = () => <Icon d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />;
const ClockIcon = () => <Icon d="M12 2v10l4 2" />;
const CheckIcon = () => <Icon d="M20 6L9 17l-5-5" />;

export default function SkillGapPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [availableRoles, setAvailableRoles] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<SkillGapAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<SkillAnalysisRequest>({
    target_role: "",
    current_skills: [],
    experience_level: "fresher",
  });
  const [skillInput, setSkillInput] = useState("");

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/auth/login");
      return;
    }
    void loadAvailableRoles();
  }, [router]);

  async function loadAvailableRoles() {
    try {
      setError(null);
      const roles = await getAvailableRoles();
      setAvailableRoles(roles);
    } catch (loadError) {
      console.error("Failed to load roles:", loadError);
      setError("Could not load target roles right now.");
    } finally {
      setLoading(false);
    }
  }

  function addSkill() {
    const skill = skillInput.trim();
    if (skill && !formData.current_skills.includes(skill)) {
      setFormData({
        ...formData,
        current_skills: [...formData.current_skills, skill],
      });
      setSkillInput("");
    }
  }

  function removeSkill(skillToRemove: string) {
    setFormData({
      ...formData,
      current_skills: formData.current_skills.filter((skill) => skill !== skillToRemove),
    });
  }

  async function handleAnalyze() {
    if (!formData.target_role || formData.current_skills.length === 0) {
      return;
    }

    setAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeSkillGap(formData);
      setAnalysis(result);
    } catch (analyzeError) {
      console.error("Analysis failed:", analyzeError);
      setError("Skill gap analysis failed. Please retry.");
    } finally {
      setAnalyzing(false);
    }
  }

  function getPriorityColor(priority: string) {
    switch (priority) {
      case "high":
        return "text-red-600 bg-red-50 border-red-200";
      case "medium":
        return "text-amber-600 bg-amber-50 border-amber-200";
      case "low":
        return "text-green-600 bg-green-50 border-green-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  }

  function getReadinessColor(score: number) {
    if (score >= 80) return "text-emerald-600";
    if (score >= 60) return "text-amber-600";
    return "text-red-600";
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-8">
        <div className="animate-pulse">
          <div className="mb-4 h-8 w-1/3 rounded bg-gray-200" />
          <div className="mb-8 h-4 w-2/3 rounded bg-gray-200" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded bg-gray-200" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-shell">
      <PageHeader
        kicker="Career Growth"
        title="Skill Gap Analysis"
        description="Compare your current skills with target role requirements and get personalized learning recommendations."
        meta={error ? <StatusBanner variant="error">{error}</StatusBanner> : null}
      />

      {!analysis ? (
        <SurfaceCard className="mt-8" title="Role analysis setup" description="Choose a target role, add your current skills, and generate a development plan.">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Target Role</label>
              <select
                value={formData.target_role}
                onChange={(e) => setFormData({ ...formData, target_role: e.target.value })}
                className="input"
              >
                <option value="">Select a role...</option>
                {availableRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Experience Level</label>
              <select
                value={formData.experience_level}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    experience_level: e.target.value as SkillAnalysisRequest["experience_level"],
                  })
                }
                className="input"
              >
                <option value="fresher">Fresher</option>
                <option value="experienced">Experienced</option>
                <option value="veteran">Veteran</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium text-slate-700">Current Skills</label>
            <ActionGroup className="mb-3 items-stretch">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Enter a skill (e.g. Python, React, SQL)"
                className="input min-w-0 flex-1"
              />
              <button type="button" onClick={addSkill} className="button-primary">
                Add
              </button>
            </ActionGroup>

            {formData.current_skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {formData.current_skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-sm text-indigo-800"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="font-semibold text-indigo-600 transition hover:text-indigo-800"
                      aria-label={`Remove ${skill}`}
                    >
                      x
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!formData.target_role || formData.current_skills.length === 0 || analyzing}
              className="button-primary w-full py-3"
            >
              {analyzing ? "Analyzing..." : "Analyze Skill Gaps"}
            </button>
          </div>
        </SurfaceCard>
      ) : (
        <div className="mt-8 space-y-6">
          <SurfaceCard
            title={`${analysis.target_role} Role Analysis`}
            actions={
              <button type="button" onClick={() => setAnalysis(null)} className="button-secondary text-sm">
                New Analysis
              </button>
            }
          >
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center">
                <p className="text-sm text-slate-500">Readiness Score</p>
                <p className={`mt-1 text-3xl font-bold ${getReadinessColor(analysis.overall_readiness_score)}`}>
                  {analysis.overall_readiness_score}%
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500">Skills to Develop</p>
                <p className="mt-1 text-3xl font-bold text-indigo-600">{analysis.skill_gaps.length}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500">High Priority Gaps</p>
                <p className="mt-1 text-3xl font-bold text-red-600">
                  {analysis.skill_gaps.filter((gap) => gap.priority === "high").length}
                </p>
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard title="Skill Gaps Analysis">
            <div className="space-y-3">
              {analysis.skill_gaps.map((gap, index) => (
                <div key={index} className={`rounded-lg border p-4 ${getPriorityColor(gap.priority)}`}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <h3 className="font-semibold">{gap.skill_name}</h3>
                    <span className={`rounded px-2 py-1 text-xs font-medium ${getPriorityColor(gap.priority)}`}>
                      {gap.priority} priority
                    </span>
                  </div>

                  <div className="mb-2 text-sm text-slate-600">
                    Current: {gap.current_level || "None"} -&gt; Required: {gap.required_level}
                  </div>

                  <div className="mb-2 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <ClockIcon /> {gap.estimated_time}
                    </span>
                    <span className="flex items-center gap-1">
                      <TargetIcon /> Gap Level: {gap.gap_level}/3
                    </span>
                  </div>

                  {gap.learning_resources.length > 0 ? (
                    <div className="mt-3">
                      <p className="mb-1 text-sm font-medium text-slate-700">Recommended Resources:</p>
                      <ul className="space-y-1 text-sm text-slate-600">
                        {gap.learning_resources.map((resource, idx) => (
                          <li key={idx} className="flex items-center gap-1">
                            <div className="h-3 w-3">
                              <BookIcon />
                            </div>
                            {resource}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </SurfaceCard>

          <div className="grid gap-6 md:grid-cols-2">
            <SurfaceCard title="Development Plan">
              <ul className="space-y-2">
                {analysis.development_plan.map((step, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600">
                      <CheckIcon />
                    </div>
                    <span className="text-sm text-slate-600">{step}</span>
                  </li>
                ))}
              </ul>
            </SurfaceCard>

            <SurfaceCard title="Next Steps">
              <ul className="space-y-2">
                {analysis.next_steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="mt-0.5 h-5 w-5 flex-shrink-0 text-indigo-600">
                      <TrendIcon />
                    </div>
                    <span className="text-sm text-slate-600">{step}</span>
                  </li>
                ))}
              </ul>
            </SurfaceCard>
          </div>
        </div>
      )}
    </section>
  );
}
