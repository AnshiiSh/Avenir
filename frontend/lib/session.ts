const TOKEN_KEY = "avenir_token";
const USER_EMAIL_KEY = "avenir_user_email";
const GUEST_KEY = "avenir_guest";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === "undefined") return;
  const isHttps = window.location.protocol === "https:";
  const secure = isHttps ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const cookieValue = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1];

  if (!cookieValue) return null;
  return decodeURIComponent(cookieValue);
}

function clearCookie(name: string) {
  if (typeof document === "undefined") return;
  const isHttps = window.location.protocol === "https:";
  const secure = isHttps ? "; Secure" : "";
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

function notifyAuthChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("avenir:auth-changed"));
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return getCookie(TOKEN_KEY) ?? window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  if (typeof window === "undefined") return;
  setCookie(TOKEN_KEY, token, COOKIE_MAX_AGE_SECONDS);
  window.localStorage.setItem(TOKEN_KEY, token);
  clearGuestMode();
  notifyAuthChanged();
}

export function clearToken() {
  if (typeof window === "undefined") return;
  clearCookie(TOKEN_KEY);
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_EMAIL_KEY);
  notifyAuthChanged();
}

export function getUserEmail(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(USER_EMAIL_KEY);
}

export function setUserEmail(email: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USER_EMAIL_KEY, email);
}

export function isLoggedIn(): boolean {
  return Boolean(getToken());
}

export function enableGuestMode() {
  if (typeof window === "undefined") return;
  clearToken();
  setCookie(GUEST_KEY, "1", COOKIE_MAX_AGE_SECONDS);
  notifyAuthChanged();
}

export function clearGuestMode() {
  if (typeof window === "undefined") return;
  clearCookie(GUEST_KEY);
  notifyAuthChanged();
}

export function isGuestMode(): boolean {
  if (typeof window === "undefined") return false;
  return getCookie(GUEST_KEY) === "1";
}
