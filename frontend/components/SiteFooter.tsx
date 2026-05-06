import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="footer-shell mt-16">
      <div className="footer-content mx-auto max-w-6xl px-6 py-10 text-sm">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="footer-pill">avenir platform</span>
            <p className="mt-4 text-lg font-semibold text-slate-900">A clearer operating layer for candidate readiness.</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">
              Resume diagnostics, skill matching, and guided improvement paths in one cleaner workflow.
            </p>
          </div>

          <div>
            <p className="footer-heading">Explore</p>
            <div className="mt-4 grid gap-3">
              <Link href="/resume" className="footer-link text-sm font-medium">Resume Lab</Link>
              <Link href="/matching" className="footer-link text-sm font-medium">Role Matching</Link>
              <Link href="/skills" className="footer-link text-sm font-medium">Skill Gap Analysis</Link>
            </div>
          </div>

          <div>
            <p className="footer-heading">Platform</p>
            <div className="mt-4 grid gap-3">
              <Link href="/about" className="footer-link text-sm font-medium">About</Link>
              <Link href="/auth/signup" className="footer-link text-sm font-medium">Get started</Link>
              <p className="text-xs text-slate-500">Designed for sharper candidate decisions and cleaner product growth.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
