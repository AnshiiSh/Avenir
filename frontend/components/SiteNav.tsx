"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";
import { clearGuestMode, clearToken, isGuestMode, isLoggedIn } from "@/lib/session";
import { useEffect, useMemo, useState } from "react";

type NavLink = { href: Route; label: string };

const baseLinks: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/resume", label: "Resume Lab" },
  { href: "/matching", label: "Matching" },
  { href: "/about", label: "About" }
];

type ThemeMode = "light" | "dark";
const THEME_KEY = "avenir_theme";

export default function SiteNav() {
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(false);
  const [guestMode, setGuestMode] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("light");

  const links = useMemo(() => {
    return [...baseLinks, { href: (loggedIn ? "/dashboard" : "/auth/login") as Route, label: loggedIn ? "Dashboard" : "Login" }];
  }, [loggedIn]);

  useEffect(() => {
    const root = document.documentElement;
    const saved = window.localStorage.getItem(THEME_KEY);
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme: ThemeMode = saved === "dark" || saved === "light" ? (saved as ThemeMode) : systemPrefersDark ? "dark" : "light";

    root.dataset.theme = initialTheme;
    setTheme(initialTheme);

    function syncAuthState() {
      setLoggedIn(isLoggedIn());
      setGuestMode(isGuestMode());
    }

    syncAuthState();
    window.addEventListener("avenir:auth-changed", syncAuthState);
    window.addEventListener("storage", syncAuthState);
    return () => {
      window.removeEventListener("avenir:auth-changed", syncAuthState);
      window.removeEventListener("storage", syncAuthState);
    };
  }, []);

  function toggleTheme() {
    const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem(THEME_KEY, nextTheme);
    setTheme(nextTheme);
  }

  return (
    <header className="nav-shell">
      <nav className="nav-container">
        <Link href="/" className="brand-text inline-flex items-center gap-3">
          <span className="brand-mark">A</span>
          <span>
            <span className="block text-lg font-bold">avenir</span>
            <span className="hidden text-xs font-medium text-slate-500 sm:block">career intelligence workspace</span>
          </span>
        </Link>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
          <div className="nav-links rounded-full border border-slate-200/60 bg-white/40 px-2 py-2 backdrop-blur-md">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    active ? "nav-link-active" : "nav-link"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="nav-actions">
            {!loggedIn && guestMode ? <span className="nav-status">Guest mode</span> : null}
            {loggedIn ? (
              <button
                type="button"
                onClick={() => {
                  clearToken();
                  clearGuestMode();
                  setLoggedIn(false);
                  setGuestMode(false);
                }}
                className="nav-action rounded-full px-4 py-2 text-sm font-medium transition"
              >
                Logout
              </button>
            ) : null}
            <button
              type="button"
              onClick={toggleTheme}
              className="nav-action theme-switch rounded-full px-4 py-2 text-sm font-medium transition"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? "Light" : "Dark"}
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
