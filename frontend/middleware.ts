import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE = "avenir_token";
const GUEST_COOKIE = "avenir_guest";

const AUTH_ROUTES = ["/auth/login", "/auth/signup"];
const PROTECTED_ROUTES = ["/dashboard", "/resume", "/matching", "/skills"];
const GUEST_ALLOWED_ROUTES = ["/", "/about"];

function isPathMatch(pathname: string, routes: string[]): boolean {
  return routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function readCookie(request: NextRequest, key: string): string | undefined {
  const runtimeCookie = request.cookies.get(key)?.value;
  if (runtimeCookie) return runtimeCookie;

  const rawCookieHeader = request.headers.get("cookie");
  if (!rawCookieHeader) return undefined;

  const match = rawCookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${key}=`));

  if (!match) return undefined;
  return decodeURIComponent(match.slice(key.length + 1));
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname === "/favicon.ico") {
    return NextResponse.next();
  }

  const hasAuthToken = Boolean(readCookie(request, AUTH_COOKIE));
  const isGuest = readCookie(request, GUEST_COOKIE) === "1";
  const onAuthPage = isPathMatch(pathname, AUTH_ROUTES);
  const protectedPath = isPathMatch(pathname, PROTECTED_ROUTES);

  if (hasAuthToken && onAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (!protectedPath) {
    return NextResponse.next();
  }

  if (hasAuthToken) {
    return NextResponse.next();
  }

  if (isGuest && isPathMatch(pathname, GUEST_ALLOWED_ROUTES)) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/auth/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
