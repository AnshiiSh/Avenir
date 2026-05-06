import type {
  AuthTokenResponse,
  CandidatePayload,
  LoginOtpRequestPayload,
  LoginOtpVerifyPayload,
  LoginPayload,
  MatchResponse,
  OtpChallengeResponse,
  ProfileResponse,
  ProfileUpdatePayload,
  RunCreatePayload,
  RunDetailResponse,
  RunListResponse,
  RunSummaryResponse,
  ResumeAnalyzePayload,
  ResumeAnalyzeResponse,
  ResumeParseResponse,
  ResumeTailorPayload,
  ResumeTailorResponse,
  SignUpPayload,
  SkillAnalysisRequest,
  SkillGapAnalysis,
} from "@/lib/types";
import { clearToken, getToken } from "@/lib/session";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
const API_TIMEOUT_MS = 15_000;

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT";
  body?: unknown;
  auth?: boolean;
  retries?: number;
  timeoutMs?: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractErrorMessage(errorBody: unknown, fallback: string): string {
  if (isRecord(errorBody) && typeof errorBody.detail === "string" && errorBody.detail.trim()) {
    return errorBody.detail;
  }

  if (isRecord(errorBody) && Array.isArray(errorBody.detail) && errorBody.detail.length > 0) {
    const messages = errorBody.detail
      .map((entry) => {
        if (isRecord(entry) && typeof entry.msg === "string") {
          return entry.msg;
        }
        return null;
      })
      .filter((msg): msg is string => Boolean(msg));

    if (messages.length > 0) {
      return messages.join("; ");
    }
  }

  if (typeof errorBody === "string" && errorBody.trim()) {
    return errorBody;
  }

  return fallback;
}

function withQuery(path: string, params: URLSearchParams): string {
  const query = params.toString();
  if (!query) return path;
  return `${path}?${query}`;
}

async function requestJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = false, retries = 1, timeoutMs = API_TIMEOUT_MS } = options;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const headers: Record<string, string> = {};
      const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
      if (!isFormData) {
        headers["Content-Type"] = "application/json";
      }

      if (auth) {
        const token = getToken();
        if (!token) {
          throw new Error("Authentication required. Please log in.");
        }
        headers.Authorization = `Bearer ${token}`;
      }

      const controller = new AbortController();
      const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);
      let response: Response;
      try {
        response = await fetch(`${API_BASE}${path}`, {
          method,
          headers,
          body: isFormData ? (body as FormData) : body ? JSON.stringify(body) : undefined,
          cache: "no-store",
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutHandle);
      }

      if (!response.ok) {
        const fallbackMessage = `Request failed with ${response.status}`;
        let message = fallbackMessage;

        try {
          const errorBody = await response.json();
          message = extractErrorMessage(errorBody, fallbackMessage);
        } catch {
          const text = await response.text();
          message = extractErrorMessage(text, fallbackMessage);
        }

        if (response.status === 401) {
          clearToken();
          throw new ApiError(`Authentication failed: ${message}`, response.status);
        }

        throw new ApiError(message, response.status);
      }

      return (await response.json()) as T;
    } catch (error) {
      lastError = error;
      if (error instanceof DOMException && error.name === "AbortError") {
        lastError = new ApiError("Request timed out. Please retry.");
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
      }
    }
  }

  if (lastError instanceof Error) {
    throw lastError;
  }
  throw new ApiError("Request failed");
}

export function signUp(payload: SignUpPayload): Promise<AuthTokenResponse> {
  return requestJson<AuthTokenResponse>("/auth/signup", { method: "POST", body: payload });
}

export function login(payload: LoginPayload): Promise<AuthTokenResponse> {
  return requestJson<AuthTokenResponse>("/auth/login", { method: "POST", body: payload });
}

export function requestLoginOtp(payload: LoginOtpRequestPayload): Promise<OtpChallengeResponse> {
  return requestJson<OtpChallengeResponse>("/auth/login/request-otp", { method: "POST", body: payload });
}

export function verifyLoginOtp(payload: LoginOtpVerifyPayload): Promise<AuthTokenResponse> {
  return requestJson<AuthTokenResponse>("/auth/login/verify-otp", { method: "POST", body: payload });
}

export async function getMatches(candidate: CandidatePayload): Promise<MatchResponse[]> {
  try {
    const token = getToken();
    if (!token) {
      return [];
    }

    await requestJson("/data/matches/calculate", {
      method: "POST",
      body: candidate,
      auth: true,
      retries: 1,
    });

    const response = await requestJson<{ matches: MatchResponse[] }>("/data/matches", {
      auth: true,
      retries: 1,
    });

    return response.matches;
  } catch (error) {
    console.error("Failed to get matches", error);
    return [];
  }
}

export async function analyzeResume(payload: ResumeAnalyzePayload): Promise<ResumeAnalyzeResponse> {
  try {
    const token = getToken();
    if (!token) {
      throw new Error("Not authenticated");
    }

    const response = await requestJson<{ analysis: ResumeAnalyzeResponse }>("/data/resume-analyze", {
      method: "POST",
      body: {
        resume_text: payload.resume_text,
        skills: payload.skills,
        target_role: payload.target_role,
        candidate_level: payload.candidate_level,
      },
      auth: true,
      retries: 1,
    });

    return response.analysis;
  } catch (error) {
    console.error("Failed to analyze resume", error);
    throw error;
  }
}

export async function parseResumeFile(file: File): Promise<ResumeParseResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return requestJson<ResumeParseResponse>("/matching/parse-file", {
    method: "POST",
    body: formData,
    retries: 0,
  });
}

export function tailorResume(payload: ResumeTailorPayload): Promise<ResumeTailorResponse> {
  return requestJson<ResumeTailorResponse>("/matching/tailor", {
    method: "POST",
    body: payload,
    retries: 1,
    timeoutMs: 20_000,
  });
}

export function createRun(payload: RunCreatePayload): Promise<RunSummaryResponse> {
  return requestJson<RunSummaryResponse>("/runs", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export function getLatestRun(): Promise<RunSummaryResponse> {
  return requestJson<RunSummaryResponse>("/runs/latest", {
    method: "GET",
    auth: true,
  });
}

export function getRunHistory(page = 1, pageSize = 10): Promise<RunListResponse> {
  return requestJson<RunListResponse>(`/runs?page=${page}&page_size=${pageSize}`, {
    method: "GET",
    auth: true,
  });
}

export function getRunById(runId: string): Promise<RunDetailResponse> {
  return requestJson<RunDetailResponse>(`/runs/${runId}`, {
    method: "GET",
    auth: true,
  });
}

export async function downloadRunExport(runId: string, format: "json" | "txt" = "json"): Promise<void> {
  const token = getToken();
  if (!token) {
    throw new ApiError("Authentication required. Please log in.");
  }

  const response = await fetch(`${API_BASE}/runs/${runId}/export?format=${format}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const fallbackMessage = `Export failed with ${response.status}`;
    let message = fallbackMessage;
    try {
      message = extractErrorMessage(await response.json(), fallbackMessage);
    } catch {
      message = extractErrorMessage(await response.text(), fallbackMessage);
    }
    throw new ApiError(message, response.status);
  }

  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const nameMatch = disposition.match(/filename=\"?([^\";]+)\"?/i);
  const fileName = nameMatch?.[1] ?? `resume-run-export.${format}`;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function getProfile(): Promise<ProfileResponse> {
  return requestJson<ProfileResponse>("/auth/me", {
    method: "GET",
    auth: true,
  });
}

export function updateProfile(payload: ProfileUpdatePayload): Promise<ProfileResponse> {
  return requestJson<ProfileResponse>("/auth/me", {
    method: "PUT",
    body: payload,
    auth: true,
  });
}

export function analyzeSkillGap(payload: SkillAnalysisRequest): Promise<SkillGapAnalysis> {
  return requestJson<SkillGapAnalysis>("/skills/analyze-gap", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export function getAvailableRoles(): Promise<string[]> {
  return requestJson<string[]>("/skills/available-roles", {
    method: "GET",
    auth: true,
  });
}

export function getRoleRequirements(roleName: string): Promise<any> {
  return requestJson<any>(`/skills/role-requirements/${roleName}`, {
    method: "GET",
    auth: true,
  });
}

export async function getSkillDemands(): Promise<any[]> {
  try {
    const response = await requestJson<{ data: any[] }>("/data/skill-demands");
    return response.data;
  } catch (error) {
    console.error("Failed to get skill demands", error);
    return [];
  }
}

export async function getJobs(options?: { active_only?: boolean; company_type?: string }): Promise<any[]> {
  try {
    const params = new URLSearchParams();
    if (options?.active_only !== undefined) {
      params.append("active_only", options.active_only.toString());
    }
    if (options?.company_type) {
      params.append("company_type", options.company_type);
    }

    const response = await requestJson<{ jobs: any[] }>(withQuery("/data/jobs", params));
    return response.jobs;
  } catch (error) {
    console.error("Failed to get jobs", error);
    return [];
  }
}

export async function getUpgradeImpacts(activeOnly: boolean = true): Promise<any[]> {
  try {
    const response = await requestJson<{ data: any[] }>(`/data/upgrade-impacts?active_only=${activeOnly}`);
    return response.data;
  } catch (error) {
    console.error("Failed to get upgrade impacts", error);
    return [];
  }
}

export async function initializeData(): Promise<any> {
  try {
    return await requestJson<any>("/data/initialize", {
      method: "POST",
      auth: true,
    });
  } catch (error) {
    console.error("Failed to initialize data", error);
    throw error;
  }
}
