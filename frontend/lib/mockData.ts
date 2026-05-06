import type { CandidateLevel, MatchResponse, ResumeAnalyzeResponse } from "@/lib/types";

export const skillDemand = [
  { skill: "Python", startups: 40, companies: 72, mncs: 66 },
  { skill: "React", startups: 55, companies: 68, mncs: 59 },
  { skill: "SQL", startups: 37, companies: 76, mncs: 81 },
  { skill: "ML", startups: 48, companies: 62, mncs: 57 },
  { skill: "DevOps", startups: 33, companies: 58, mncs: 64 },
];

export const upgradeImpact = [
  { item: "Resume Optimization", impact: 18 },
  { item: "Portfolio Projects", impact: 24 },
  { item: "Certifications", impact: 21 },
  { item: "Mock Interviews", impact: 16 },
  { item: "GitHub Activity", impact: 12 },
];

const mockJobs = [
  { id: "job-101", title: "AI Intern", company_type: "Startup", required_skills: ["Python", "ML", "NLP"] },
  { id: "job-102", title: "Backend Engineer", company_type: "Company", required_skills: ["Python", "FastAPI", "SQL"] },
  { id: "job-103", title: "Data Analyst", company_type: "MNC", required_skills: ["SQL", "Python", "Tableau"] },
  { id: "job-104", title: "Frontend Intern", company_type: "Startup", required_skills: ["React", "TypeScript", "CSS"] },
] as const;

export function mockMatchResults(skills: string[]): MatchResponse[] {
  const normalized = skills.map((s) => s.trim().toLowerCase()).filter(Boolean);

  return mockJobs
    .map((job) => {
      const required = job.required_skills.map((skill) => skill.toLowerCase());
      const overlap = required.filter((skill) => normalized.includes(skill)).length;
      const similarity = required.length === 0 ? 0 : overlap / required.length;
      const mlScore = Math.min(1, 0.45 + normalized.length * 0.06);
      const finalScore = Number((0.7 * similarity + 0.3 * mlScore).toFixed(4));

      return {
        job_id: job.id,
        title: job.title,
        company_type: job.company_type,
        similarity_score: Number(similarity.toFixed(4)),
        ml_score: Number(mlScore.toFixed(4)),
        final_score: finalScore,
      };
    })
    .sort((a, b) => b.final_score - a.final_score);
}

export function mockResumeAnalysis(
  skills: string[],
  targetRole?: string,
  candidateLevel: CandidateLevel = "fresher"
): ResumeAnalyzeResponse {
  const normalized = skills.map((item) => item.trim()).filter(Boolean);
  const baseScore = Math.min(92, 55 + normalized.length * 5);
  const roleLine = targetRole ? `Tailor bullets toward ${targetRole} responsibilities.` : "Define a target role for sharper positioning.";

  return {
    quality_score: baseScore,
    detected_skills: normalized.length > 0 ? normalized : ["Communication", "Problem Solving"],
    candidate_level: candidateLevel,
    target_role: targetRole,
    highlights: [
      "Concise structure detected with clear sectioning.",
      "Project statements can include stronger measurable outcomes.",
      "Technical stack coverage is competitive for early-career roles.",
    ],
    next_steps: [
      "Add at least two quantified achievements in experience bullets.",
      roleLine,
      "Align keywords to top 3 target job postings before applying.",
    ],
  };
}
