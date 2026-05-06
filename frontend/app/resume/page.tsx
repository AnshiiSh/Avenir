"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import ActionGroup from "@/components/ui/ActionGroup";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import StatusBanner from "@/components/ui/StatusBanner";
import SurfaceCard from "@/components/ui/SurfaceCard";
import {
  analyzeResume,
  createRun,
  downloadRunExport,
  getRunById,
  getRunHistory,
  parseResumeFile,
  tailorResume,
} from "@/lib/api";
import { isLoggedIn } from "@/lib/session";
import type { CandidateLevel, RunSummaryResponse, ResumeAnalyzeResponse, ResumeTailorResponse } from "@/lib/types";

function extractSkills(input: string): string[] {
  return input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const LEVEL_OPTIONS: CandidateLevel[] = ["fresher", "experienced", "veteran"];

export default function ResumePage() {
  const [skillsText, setSkillsText] = useState("Python, SQL, React");
  const [targetRole, setTargetRole] = useState("Backend Engineer");
  const [candidateLevel, setCandidateLevel] = useState<CandidateLevel>("fresher");
  const [resumeText, setResumeText] = useState("");
  const [jobRequirement, setJobRequirement] = useState(
    "Requirements: Python, FastAPI, SQL, REST APIs, cloud deployment, ownership of backend services."
  );
  const [sourceFileName, setSourceFileName] = useState<string | undefined>(undefined);
  const [result, setResult] = useState<ResumeAnalyzeResponse | null>(null);
  const [tailoredResult, setTailoredResult] = useState<ResumeTailorResponse | null>(null);
  const [history, setHistory] = useState<RunSummaryResponse[]>([]);
  const [savedRunId, setSavedRunId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tailoring, setTailoring] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState<"json" | "txt" | null>(null);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [autoStatus, setAutoStatus] = useState("Idle");
  const analyzeCounterRef = useRef(0);

  const skills = useMemo(() => extractSkills(skillsText), [skillsText]);

  async function refreshHistory() {
    if (!isLoggedIn()) return;
    try {
      const response = await getRunHistory(1, 8);
      setHistory(response.items);
    } catch (historyError) {
      console.error(historyError);
      setHistory([]);
    }
  }

  useEffect(() => {
    void refreshHistory();
  }, []);

  async function triggerAnalysis(source: "manual" | "auto" = "manual") {
    if (!resumeText.trim() || skills.length === 0) {
      return null;
    }

    const requestId = analyzeCounterRef.current + 1;
    analyzeCounterRef.current = requestId;

    setError(null);
    setLoading(true);
    if (source === "auto") {
      setAutoStatus("Analyzing live...");
    }

    try {
      const response = await analyzeResume({
        resume_text: resumeText,
        skills,
        target_role: targetRole,
        candidate_level: candidateLevel,
      });

      if (requestId === analyzeCounterRef.current) {
        setResult(response);
        if (source === "auto") {
          setAutoStatus("Live analysis updated (not saved)");
        }
      }
      return response;
    } catch (submitError) {
      console.error(submitError);
      if (requestId === analyzeCounterRef.current) {
        setError("Resume analysis failed. Please retry.");
        if (source === "auto") {
          setAutoStatus("Live analysis unavailable");
        }
      }
      return null;
    } finally {
      if (requestId === analyzeCounterRef.current) {
        setLoading(false);
      }
    }
  }

  async function onFileChange(file: File | null) {
    if (!file) return;
    setError(null);
    setSourceFileName(file.name);
    setIsParsingFile(true);
    try {
      const parsed = await parseResumeFile(file);
      setResumeText(parsed.resume_text);
      setCandidateLevel(parsed.inferred_level);
      setAutoStatus(`Parsed ${parsed.extracted_chars} chars from ${file.name}`);
    } catch (fileError) {
      console.error(fileError);
      setError("Could not parse this file. Upload txt, docx, or text-based pdf.");
    } finally {
      setIsParsingFile(false);
    }
  }

  async function saveCurrentRun() {
    if (!resumeText.trim() || skills.length === 0) {
      return;
    }
    if (!isLoggedIn()) {
      setAutoStatus("Login required to save run");
      return;
    }

    setSaving(true);
    try {
      const saved = await createRun({
        resume_text: resumeText,
        skills,
        target_role: targetRole,
        candidate_level: candidateLevel,
        source_file_name: sourceFileName,
      });
      setSavedRunId(saved.run_id);
      setAutoStatus(`Saved run ${saved.run_id}`);
      await refreshHistory();
    } catch (saveError) {
      console.error(saveError);
      setAutoStatus("Analysis updated but save failed");
    } finally {
      setSaving(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!resumeText.trim()) {
      setError("Please upload or paste resume text.");
      return;
    }

    if (skills.length === 0) {
      setError("Please add at least one skill.");
      return;
    }

    const analysis = await triggerAnalysis("manual");
    if (analysis) {
      await saveCurrentRun();
    }
  }

  async function handleTailorResume() {
    if (!resumeText.trim()) {
      setError("Please upload or paste resume text before tailoring.");
      return;
    }

    if (!jobRequirement.trim()) {
      setError("Paste the job requirement before tailoring the resume.");
      return;
    }

    setError(null);
    setTailoring(true);
    setAutoStatus("Tailoring resume to job requirement...");
    try {
      const response = await tailorResume({
        resume_text: resumeText,
        job_requirement: jobRequirement,
        skills,
        target_role: targetRole,
        candidate_level: candidateLevel,
      });
      setTailoredResult(response);
      setAutoStatus(`Tailored draft ready for ${response.target_role}`);
    } catch (tailorError) {
      console.error(tailorError);
      setError("Could not tailor the resume. Check the job requirement and retry.");
      setAutoStatus("Tailoring unavailable");
    } finally {
      setTailoring(false);
    }
  }

  async function loadRunDetail(runId: string) {
    try {
      const detail = await getRunById(runId);
      setResult({
        quality_score: detail.quality_score,
        detected_skills: detail.detected_skills,
        candidate_level: detail.candidate_level,
        target_role: detail.target_role,
        highlights: detail.highlights,
        next_steps: detail.next_steps,
      });
      setSavedRunId(detail.run_id);
      setTargetRole(detail.target_role ?? "");
      setCandidateLevel(detail.candidate_level);
      setSkillsText(detail.skills.join(", "));
      setAutoStatus(`Loaded run ${detail.run_id}`);
    } catch (detailError) {
      console.error(detailError);
      setError("Could not load selected run.");
    }
  }

  async function handleDownload(format: "json" | "txt") {
    if (!savedRunId) {
      setAutoStatus("Save the run before downloading.");
      return;
    }

    setDownloading(format);
    try {
      await downloadRunExport(savedRunId, format);
      setAutoStatus(`Downloaded ${format.toUpperCase()} export`);
    } catch (downloadError) {
      console.error(downloadError);
      setAutoStatus(`Download failed (${format.toUpperCase()})`);
    } finally {
      setDownloading(null);
    }
  }

  useEffect(() => {
    if (!resumeText.trim() || skills.length === 0 || isParsingFile) {
      return;
    }

    const timeout = setTimeout(() => {
      void triggerAnalysis("auto");
    }, 800);

    return () => clearTimeout(timeout);
  }, [resumeText, skillsText, targetRole, candidateLevel, isParsingFile]);

  return (
    <section className="page-shell">
      <PageHeader
        kicker="Resume Intelligence"
        title="Resume Lab"
        description="Real-time resume monitoring with PDF/docx parsing and persisted runs for dashboard-ready insights."
        meta={
          <div className="grid gap-3">
            <StatusBanner variant="muted">
              Live monitor: {isParsingFile ? "Parsing file..." : loading ? "Updating analysis..." : autoStatus}
            </StatusBanner>
            {savedRunId ? <StatusBanner variant="success">Saved run ID: {savedRunId}</StatusBanner> : null}
          </div>
        }
      />

      <form onSubmit={onSubmit} className="panel mt-6 grid gap-4">
        <div className="grid gap-4 md:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">
            Target role
            <input
              value={targetRole}
              onChange={(event) => setTargetRole(event.target.value)}
              className="input mt-1"
              placeholder="Backend Engineer"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Candidate level
            <select
              value={candidateLevel}
              onChange={(event) => setCandidateLevel(event.target.value as CandidateLevel)}
              className="input mt-1"
            >
              {LEVEL_OPTIONS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Skills (comma separated)
            <input
              value={skillsText}
              onChange={(event) => setSkillsText(event.target.value)}
              className="input mt-1"
              placeholder="Python, FastAPI, SQL"
            />
          </label>
        </div>

        <label className="text-sm font-medium text-slate-700">
          Resume file (PDF, DOCX, TXT)
          <input
            type="file"
            onChange={(event) => void onFileChange(event.target.files?.[0] ?? null)}
            className="input mt-1"
            accept=".txt,.md,.docx,.pdf"
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Resume text
          <textarea
            value={resumeText}
            onChange={(event) => setResumeText(event.target.value)}
            className="input mt-1 min-h-40"
            placeholder="Paste resume text if file extraction is limited..."
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Job requirement
          <textarea
            value={jobRequirement}
            onChange={(event) => setJobRequirement(event.target.value)}
            className="input mt-1 min-h-32"
            placeholder="Paste the job description, required skills, responsibilities, or role requirements..."
          />
        </label>

        {error ? <StatusBanner variant="error">{error}</StatusBanner> : null}

        <ActionGroup>
          <button type="submit" className="button-primary" disabled={loading || isParsingFile || saving}>
            {loading || saving ? "Saving..." : "Analyze + Save Run"}
          </button>
          <button
            type="button"
            className="button-primary"
            disabled={tailoring || isParsingFile || !resumeText.trim() || !jobRequirement.trim()}
            onClick={() => void handleTailorResume()}
          >
            {tailoring ? "Tailoring..." : "Tailor Resume"}
          </button>
          <button
            type="button"
            className="button-secondary"
            onClick={() => {
              setResumeText("");
              setResult(null);
              setTailoredResult(null);
              setError(null);
              setAutoStatus("Idle");
              setSavedRunId(null);
              setSourceFileName(undefined);
            }}
          >
            Reset
          </button>
          <button
            type="button"
            className="button-secondary"
            disabled={!savedRunId || downloading !== null}
            onClick={() => void handleDownload("json")}
          >
            {downloading === "json" ? "Downloading JSON..." : "Download JSON"}
          </button>
          <button
            type="button"
            className="button-secondary"
            disabled={!savedRunId || downloading !== null}
            onClick={() => void handleDownload("txt")}
          >
            {downloading === "txt" ? "Downloading TXT..." : "Download TXT"}
          </button>
        </ActionGroup>
      </form>

      {tailoredResult ? (
        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <SurfaceCard title="Job fit">
            <p className="text-4xl font-bold text-indigo-700">{tailoredResult.match_score}%</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {tailoredResult.target_role}
            </p>
          </SurfaceCard>

          <SurfaceCard title="Matched keywords">
            <div className="flex flex-wrap gap-2">
              {tailoredResult.matched_keywords.length > 0 ? (
                tailoredResult.matched_keywords.map((keyword) => (
                  <span key={keyword} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {keyword}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-600">No strong keyword matches found yet.</p>
              )}
            </div>
          </SurfaceCard>

          <SurfaceCard title="Missing keywords">
            <div className="flex flex-wrap gap-2">
              {tailoredResult.missing_keywords.length > 0 ? (
                tailoredResult.missing_keywords.map((keyword) => (
                  <span key={keyword} className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    {keyword}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-600">No major keyword gaps from this job requirement.</p>
              )}
            </div>
          </SurfaceCard>

          <SurfaceCard title="Tailored positioning">
            <p className="text-sm font-semibold text-slate-900">{tailoredResult.tailored_headline}</p>
            <p className="mt-3 text-sm leading-6 text-slate-600">{tailoredResult.tailored_summary}</p>
          </SurfaceCard>

          <SurfaceCard title="Tailored bullets" className="lg:col-span-2">
            <ul className="space-y-2 text-sm text-slate-600">
              {tailoredResult.tailored_bullets.map((bullet) => (
                <li key={bullet}>- {bullet}</li>
              ))}
            </ul>
          </SurfaceCard>

          <SurfaceCard title="Improved resume draft" className="lg:col-span-3">
            <textarea readOnly value={tailoredResult.improved_resume} className="input min-h-80 font-mono text-xs leading-5" />
            <ul className="mt-4 space-y-2 text-xs text-slate-500">
              {tailoredResult.rewrite_notes.map((note) => (
                <li key={note}>- {note}</li>
              ))}
            </ul>
          </SurfaceCard>
        </section>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <SurfaceCard title="Recent Runs" className="lg:col-span-1">
          <div className="space-y-2">
            {history.length === 0 ? (
              <EmptyState
                title="No saved runs yet"
                description="Analyze and save a resume run to build a reusable history here."
                className="border-0 bg-transparent p-0 text-left shadow-none"
              />
            ) : (
              history.map((item) => (
                <button
                  key={item.run_id}
                  type="button"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-left text-sm transition hover:border-indigo-300"
                  onClick={() => void loadRunDetail(item.run_id)}
                >
                  <p className="font-semibold text-slate-800">{item.target_role ?? "Untitled Role"}</p>
                  <p className="text-xs text-slate-500">
                    Score {item.quality_score} | {new Date(item.created_at).toLocaleString()}
                  </p>
                </button>
              ))
            )}
          </div>
        </SurfaceCard>

        {result ? (
          <div className="grid gap-6 lg:col-span-2">
            <SurfaceCard title="Quality score">
              <p className="text-4xl font-bold text-indigo-700">{result.quality_score}</p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Level: {result.candidate_level}
              </p>
            </SurfaceCard>
            <SurfaceCard title="Detected skills">
              <div className="flex flex-wrap gap-2">
                {result.detected_skills.map((skill) => (
                  <span key={skill} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {skill}
                  </span>
                ))}
              </div>
            </SurfaceCard>
            <SurfaceCard title="Highlights">
              <ul className="space-y-2 text-sm text-slate-600">
                {result.highlights.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </SurfaceCard>
            <SurfaceCard title="Recommended next steps">
              <ul className="space-y-2 text-sm text-slate-600">
                {result.next_steps.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </SurfaceCard>
          </div>
        ) : (
          <div className="lg:col-span-2">
            <EmptyState
              title="Analysis appears here"
              description="Upload a file or paste your resume text, then run the analysis to see your score, skills, and next steps."
            />
          </div>
        )}
      </div>
    </section>
  );
}
