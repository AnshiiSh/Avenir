export type AuthTokenResponse = {
  access_token: string;
  token_type: string;
};

export type SignUpPayload = {
  email: string;
  full_name: string;
  password: string;
  profession?: string;
  is_working?: boolean;
  seeking_reason?: string;
  age?: number;
  personal_details?: string;
  professional_details?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginOtpRequestPayload = LoginPayload;

export type LoginOtpVerifyPayload = {
  email: string;
  otp_code: string;
};

export type OtpChallengeResponse = {
  message: string;
  expires_in_seconds: number;
  dev_otp?: string | null;
};

export type CandidatePayload = {
  resume_text: string;
  skills: string[];
};

export type MatchResponse = {
  job_id: string;
  title: string;
  company_type: string;
  similarity_score: number;
  ml_score: number;
  final_score: number;
};

export type CandidateLevel = "fresher" | "experienced" | "veteran";

export type ResumeAnalyzePayload = {
  resume_text: string;
  skills: string[];
  target_role?: string;
  candidate_level?: CandidateLevel;
};

export type ResumeAnalyzeResponse = {
  quality_score: number;
  detected_skills: string[];
  candidate_level: CandidateLevel;
  target_role?: string;
  highlights: string[];
  next_steps: string[];
};

export type ResumeTailorPayload = {
  resume_text: string;
  job_requirement: string;
  skills: string[];
  target_role?: string;
  candidate_level?: CandidateLevel;
};

export type ResumeTailorResponse = {
  target_role: string;
  match_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  tailored_headline: string;
  tailored_summary: string;
  tailored_bullets: string[];
  rewrite_notes: string[];
  improved_resume: string;
};

export type ResumeParseResponse = {
  resume_text: string;
  inferred_level: CandidateLevel;
  extracted_chars: number;
};

export type RunCreatePayload = {
  resume_text: string;
  skills: string[];
  target_role?: string;
  candidate_level?: CandidateLevel;
  source_file_name?: string;
};

export type RunSummaryResponse = {
  run_id: string;
  created_at: string;
  quality_score: number;
  candidate_level: CandidateLevel;
  target_role?: string;
  top_matches: MatchResponse[];
};

export type RunDetailResponse = RunSummaryResponse & {
  skills: string[];
  detected_skills: string[];
  highlights: string[];
  next_steps: string[];
  matches: MatchResponse[];
};

export type RunListResponse = {
  page: number;
  page_size: number;
  total: number;
  items: RunSummaryResponse[];
};

export type ProfileResponse = {
  email: string;
  full_name: string;
  profession: string | null;
  is_working: boolean;
  seeking_reason: string | null;
  age: number | null;
  course: string | null;
  internships: string | null;
  projects: string | null;
  other_activities: string | null;
  personal_details: string | null;
  professional_details: string | null;
};

export type ProfileUpdatePayload = Partial<Omit<ProfileResponse, "email">>;

// Skill Gap Analysis Types
export type SkillLevel = "beginner" | "intermediate" | "advanced" | "expert";

export type SkillGapItem = {
  skill_name: string;
  current_level?: SkillLevel;
  required_level: SkillLevel;
  gap_level: number;
  priority: "high" | "medium" | "low";
  learning_resources: string[];
  estimated_time: string;
};

export type SkillGapAnalysis = {
  target_role: string;
  current_skills: Array<{ skill: string; level: string }>;
  required_skills: Array<{ skill: string; level: string }>;
  skill_gaps: SkillGapItem[];
  overall_readiness_score: number;
  development_plan: string[];
  next_steps: string[];
};

export type SkillAnalysisRequest = {
  target_role: string;
  current_skills: string[];
  experience_level: "fresher" | "experienced" | "veteran";
};
