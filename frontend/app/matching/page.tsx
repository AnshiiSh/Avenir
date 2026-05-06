"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import ActionGroup from "@/components/ui/ActionGroup";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import StatusBanner from "@/components/ui/StatusBanner";
import SurfaceCard from "@/components/ui/SurfaceCard";
import { getLatestRun, getMatches, getProfile, getRunById } from "@/lib/api";
import { isLoggedIn } from "@/lib/session";
import type { MatchResponse, ProfileResponse } from "@/lib/types";

function parseSkills(input: string): string[] {
  return input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildCandidateSummary(
  profile: ProfileResponse | null,
  targetRole?: string,
  candidateLevel?: string,
  skills: string[] = [],
): string {
  const parts = [
    profile?.profession ? `${profile.profession}.` : null,
    profile?.professional_details ?? null,
    profile?.projects ? `Projects: ${profile.projects}.` : null,
    profile?.internships ? `Internships: ${profile.internships}.` : null,
    targetRole ? `Target role: ${targetRole}.` : null,
    candidateLevel ? `Candidate level: ${candidateLevel}.` : null,
    skills.length > 0 ? `Core skills: ${skills.join(", ")}.` : null,
  ];

  return parts.filter(Boolean).join(" ");
}

export default function MatchingPage() {
  const [skillsText, setSkillsText] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [minScore, setMinScore] = useState(0.4);
  const [results, setResults] = useState<MatchResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [prefillLoading, setPrefillLoading] = useState(true);
  const [prefillSource, setPrefillSource] = useState("Using manual candidate input.");
  const [error, setError] = useState<string | null>(null);

  const parsedSkills = useMemo(() => parseSkills(skillsText), [skillsText]);

  useEffect(() => {
    async function prefillCandidateContext() {
      if (!isLoggedIn()) {
        setSkillsText("Python, SQL, FastAPI");
        setResumeText("Built APIs and data workflows for internship projects.");
        setPrefillLoading(false);
        return;
      }

      try {
        const [latestRunResult, profileResult] = await Promise.allSettled([getLatestRun(), getProfile()]);

        const profile = profileResult.status === "fulfilled" ? profileResult.value : null;

        if (latestRunResult.status === "fulfilled") {
          const runDetail = await getRunById(latestRunResult.value.run_id);
          setSkillsText(runDetail.skills.join(", "));
          setResumeText(
            buildCandidateSummary(profile, runDetail.target_role, runDetail.candidate_level, runDetail.skills),
          );
          setPrefillSource("Prefilled from your latest saved resume run.");
        } else if (profile) {
          setResumeText(buildCandidateSummary(profile));
          setPrefillSource("Prefilled from your profile.");
        } else {
          setSkillsText("Python, SQL, FastAPI");
          setResumeText("Built APIs and data workflows for internship projects.");
        }
      } catch (prefillError) {
        console.error(prefillError);
        setSkillsText("Python, SQL, FastAPI");
        setResumeText("Built APIs and data workflows for internship projects.");
      } finally {
        setPrefillLoading(false);
      }
    }

    void prefillCandidateContext();
  }, []);

  const filteredResults = useMemo(() => {
    return results.filter((result) => {
      const passesCompany = companyFilter === "All" || result.company_type === companyFilter;
      const passesScore = result.final_score >= minScore;
      return passesCompany && passesScore;
    });
  }, [companyFilter, minScore, results]);

  async function runMatching() {
    setError(null);

    if (!resumeText.trim()) {
      setError("Please add a resume summary.");
      return;
    }

    if (parsedSkills.length === 0) {
      setError("Please add at least one skill.");
      return;
    }

    setLoading(true);
    try {
      const response = await getMatches({
        resume_text: resumeText.trim(),
        skills: parsedSkills,
      });
      setResults(response);
    } catch (submitError) {
      console.error(submitError);
      setError("Matching request failed. Retry in a moment.");
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runMatching();
  }

  return (
    <section className="page-shell">
      <PageHeader
        kicker="Matching Engine"
        title="Skill-to-Role Matching"
        description="Run ranked matching against available jobs, then filter by company type and score threshold."
        meta={
          <StatusBanner variant={prefillLoading ? "muted" : "info"}>
            {prefillLoading ? "Loading your saved candidate context..." : prefillSource}
          </StatusBanner>
        }
      />

      <form onSubmit={onSubmit} className="panel mt-6 grid gap-4">
        <label className="text-sm font-medium text-slate-700">
          Resume summary
          <textarea
            value={resumeText}
            onChange={(event) => {
              setResumeText(event.target.value);
              setPrefillSource("Using manual candidate input.");
            }}
            className="input mt-1 min-h-28"
            placeholder="Summarize your profile in 2-3 lines"
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Skills (comma separated)
          <input
            value={skillsText}
            onChange={(event) => {
              setSkillsText(event.target.value);
              setPrefillSource("Using manual candidate input.");
            }}
            className="input mt-1"
            placeholder="Python, React, SQL"
          />
        </label>

        {error ? <StatusBanner variant="error">{error}</StatusBanner> : null}

        <ActionGroup>
          <button type="submit" className="button-primary" disabled={loading || prefillLoading}>
            {loading ? "Scoring..." : "Find Matches"}
          </button>
          <button type="button" className="button-secondary" onClick={() => void runMatching()} disabled={loading || prefillLoading}>
            Retry
          </button>
          <button
            type="button"
            className="button-secondary"
            disabled={loading}
            onClick={() => {
              setResumeText("");
              setSkillsText("");
              setResults([]);
              setPrefillSource("Using manual candidate input.");
            }}
          >
            Clear
          </button>
        </ActionGroup>
      </form>

      <SurfaceCard className="mt-6">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Company type
            <select value={companyFilter} onChange={(event) => setCompanyFilter(event.target.value)} className="input mt-1">
              <option>All</option>
              <option>Startup</option>
              <option>Company</option>
              <option>MNC</option>
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Minimum final score ({minScore.toFixed(2)})
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={minScore}
              onChange={(event) => setMinScore(Number(event.target.value))}
              className="range-professional mt-3 w-full"
            />
          </label>
        </div>
      </SurfaceCard>

      <div className="mt-6 grid gap-4">
        {filteredResults.length === 0 ? (
          <EmptyState
            title="No matches yet"
            description="Run matching to generate scored opportunities and then refine them with the filters above."
          />
        ) : null}

        {filteredResults.map((match) => (
          <SurfaceCard key={match.job_id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{match.title}</h2>
                <p className="text-sm text-slate-500">{match.company_type}</p>
              </div>
              <div className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700">
                Final Score: {match.final_score.toFixed(2)}
              </div>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
              <p>Similarity: {match.similarity_score.toFixed(2)}</p>
              <p>ML Score: {match.ml_score.toFixed(2)}</p>
              <p>Role ID: {match.job_id}</p>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </section>
  );
}
