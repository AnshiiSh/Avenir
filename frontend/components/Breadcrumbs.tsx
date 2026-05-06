"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";

export default function Breadcrumbs() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  const parts = pathname.split("/").filter(Boolean);
  return (
    <div className="breadcrumb-shell mx-auto max-w-6xl px-6 pt-4 text-sm">
      <Link href="/" className="breadcrumb-link">
        Home
      </Link>
      {parts.map((part, idx) => {
        const href = `/${parts.slice(0, idx + 1).join("/")}` as Route;
        const label = part.charAt(0).toUpperCase() + part.slice(1);
        const isLast = idx === parts.length - 1;

        return (
          <span key={href}>
            {" "}/ {" "}
            {isLast ? (
              <span className="breadcrumb-current">{label}</span>
            ) : (
              <Link href={href} className="breadcrumb-link">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </div>
  );
}

