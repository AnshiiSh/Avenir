import Link from "next/link";
import ActionGroup from "@/components/ui/ActionGroup";
import PageHeader from "@/components/ui/PageHeader";
import SurfaceCard from "@/components/ui/SurfaceCard";

export default function AboutPage() {
  return (
    <section className="page-shell">
      <PageHeader
        kicker="Platform Overview"
        title="About avenir"
        description="Avenir helps candidates and recruiters connect faster by combining resume diagnostics, demand analytics, and AI-assisted role matching."
      />

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <SurfaceCard
          title="What this platform is for"
          description="Reduce trial-and-error in job search and improve recruitment quality with transparent, skill-driven matching workflows."
        />
        <SurfaceCard
          title="Recommended start"
          description="Create your account, run a resume analysis, and then score job matches based on skills."
        >
          <ActionGroup className="mt-4">
            <Link href="/auth/signup" className="button-primary">
              Create account
            </Link>
            <Link href="/resume" className="button-secondary">
              Analyze resume
            </Link>
          </ActionGroup>
        </SurfaceCard>
      </div>
    </section>
  );
}
