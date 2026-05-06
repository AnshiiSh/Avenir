import Link from "next/link";
import DemandChart from "@/components/DemandChart";
import UpgradeImpactChart from "@/components/UpgradeImpactChart";
import ApiTest from "@/components/ApiTest";
import DirectApiTest from "@/components/DirectApiTest";
import SimpleApiTest from "@/components/SimpleApiTest";
import ConnectionStatus from "@/components/ConnectionStatus";

const SHOW_DEBUG_PANELS =
  process.env.NEXT_PUBLIC_SHOW_DEBUG_PANELS === "true" && process.env.NODE_ENV !== "production";

const featureCards = [
  {
    title: "Resume Lab",
    eyebrow: "Signal extraction",
    description:
      "Upload a resume, parse the structure, and turn weak spots into a concrete improvement plan.",
    href: "/resume",
    cta: "Open workspace",
    metric: "Live parsing"
  },
  {
    title: "Role Matching",
    eyebrow: "Opportunity scoring",
    description:
      "Match candidate skills against active demand and compare fit across startups, companies, and MNCs.",
    href: "/matching",
    cta: "View ranked roles",
    metric: "Score filters"
  },
  {
    title: "Skill Gap Analysis",
    eyebrow: "Growth planning",
    description:
      "Compare current strengths to target role requirements and generate a focused development roadmap.",
    href: "/skills",
    cta: "Analyze gaps",
    metric: "Role readiness"
  },
  {
    title: "Candidate Dashboard",
    eyebrow: "Decision cockpit",
    description:
      "Track saved runs, profile readiness, and next actions in a single professional control surface.",
    href: "/dashboard",
    cta: "Open dashboard",
    metric: "Saved progress"
  }
] as const;

const operatingSignals = [
  {
    label: "Readiness signal",
    value: "91%",
    description: "Profile confidence after resume cleanup and skills alignment.",
    progress: "91%"
  },
  {
    label: "Shortlist velocity",
    value: "2.6x",
    description: "Faster decision cycles once evidence and fit live in one workspace.",
    progress: "76%"
  }
] as const;

const summaryRail = [
  {
    title: "Candidate-facing",
    description: "Guide users from resume diagnostics to role-fit clarity without forcing them across disconnected tools."
  },
  {
    title: "Recruiter-friendly",
    description: "Present evidence in a sharper, more scannable format so strengths, gaps, and match quality are visible quickly."
  },
  {
    title: "Built for iteration",
    description: "Every surface is tuned for fast updates, reusable patterns, and cleaner expansion as the product grows."
  }
] as const;

export default function HomePage() {
  return (
    <main className="page-shell home-shell">
      <section className="hero-shell relative overflow-hidden rounded-[2rem] px-8 py-10 text-white shadow-lg stagger-in md:px-10 md:py-12">
        <div className="hero-glow hero-glow-left" />
        <div className="hero-glow hero-glow-right" />

        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-eyebrow">Career Intelligence Suite</p>
            <h1 className="hero-title mt-5">
              Build sharper candidates.
              <br />
              Make faster hiring calls.
            </h1>
            <p className="hero-description mt-5">
              Avenir turns resumes, skill evidence, and role demand into one product-grade workspace for candidate
              readiness. It helps people understand what to improve and helps teams spot fit without noise.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/resume" className="button-primary">
                Start Resume Lab
              </Link>
              <Link href="/matching" className="button-secondary border-white/20 bg-white/10 text-white hover:bg-white/15">
                Explore Matching
              </Link>
              <Link href="/auth/signup" className="button-secondary border-white/20 bg-transparent text-white hover:bg-white/10">
                Create Account
              </Link>
            </div>

            <div className="hero-proof-grid mt-8">
              <div className="hero-proof-card">
                <p className="text-xs uppercase tracking-[0.16em] text-blue-100/76">Resume quality uplift</p>
                <p className="hero-proof-value mt-2">+34%</p>
              </div>
              <div className="hero-proof-card">
                <p className="text-xs uppercase tracking-[0.16em] text-blue-100/76">Role-match precision</p>
                <p className="hero-proof-value mt-2">91%</p>
              </div>
              <div className="hero-proof-card">
                <p className="text-xs uppercase tracking-[0.16em] text-blue-100/76">Time saved</p>
                <p className="hero-proof-value mt-2">2.6x faster</p>
              </div>
            </div>
          </div>

          <div className="signal-board">
            <div className="signal-card">
              <p className="signal-kicker">Live workspace brief</p>
              <h2 className="signal-title mt-3">One interface for resume signals, role fit, and skill readiness.</h2>
              <p className="mt-3 text-sm leading-6 text-blue-100/76">
                Move from fragmented analysis to a polished operating surface where each action produces evidence the
                user can actually use.
              </p>
            </div>

            {operatingSignals.map((signal) => (
              <div key={signal.label} className="signal-card">
                <div className="signal-metric">
                  <div>
                    <p className="signal-kicker">{signal.label}</p>
                    <p className="signal-number mt-2">{signal.value}</p>
                  </div>
                  <p className="max-w-[10rem] text-right text-xs leading-5 text-blue-100/70">{signal.description}</p>
                </div>
                <div className="signal-track mt-4">
                  <span style={{ width: signal.progress }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="section-kicker">Core workflows</p>
            <h2 className="section-title mt-3">Everything needed for candidate readiness</h2>
          </div>
          <span className="metric-chip">4 product surfaces</span>
        </div>

        <div className="workflow-grid">
          {featureCards.map((card, index) => (
            <Link
              key={card.title}
              href={card.href}
              className="click-card panel workflow-card card-enter"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="workflow-icon">{card.title.charAt(0)}</div>
                <span className="metric-chip">{card.metric}</span>
              </div>
              <div>
                <p className="workflow-eyebrow">{card.eyebrow}</p>
                <h3 className="mt-2 text-xl font-semibold text-slate-900">{card.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{card.description}</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-sky-700 transition hover:text-sky-600">
                {card.cta}
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {SHOW_DEBUG_PANELS ? (
        <>
          <ApiTest />
          <DirectApiTest />
          <SimpleApiTest />
          <ConnectionStatus />
        </>
      ) : null}

      <section className="insight-grid">
        <div className="grid gap-6">
          <Link href="/matching" className="click-card panel chart-link">
            <div>
              <p className="workflow-eyebrow">Demand analytics</p>
              <h3 className="mt-2 text-xl font-semibold text-slate-900">Demand across hiring ecosystems</h3>
              <p className="mt-2 text-sm text-slate-600">
                Compare the skills most valued by startups, companies, and MNCs to sharpen role targeting.
              </p>
            </div>
            <DemandChart />
          </Link>

          <Link href="/resume" className="click-card panel chart-link">
            <div>
              <p className="workflow-eyebrow">Upgrade impact</p>
              <h3 className="mt-2 text-xl font-semibold text-slate-900">Recruitment efficiency lift</h3>
              <p className="mt-2 text-sm text-slate-600">
                Visualize how profile improvements can change response quality and application readiness.
              </p>
            </div>
            <UpgradeImpactChart />
          </Link>
        </div>

        <aside className="summary-rail">
          {summaryRail.map((item) => (
            <div key={item.title} className="summary-rail-card">
              <p className="workflow-eyebrow">{item.title}</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
            </div>
          ))}
        </aside>
      </section>
    </main>
  );
}
