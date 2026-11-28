import { ImportPanel } from "@/components/import-panel";
import { PlanList } from "@/components/plan-list";
import { SiteHeader } from "@/components/site-header";
import { listPlans } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const plans = await listPlans();

  return (
    <div className="grain min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
        <section className="relative overflow-hidden rounded-[1.75rem] border border-border/60 bg-gradient-to-br from-white/80 via-sky-50/50 to-amber-50/60 px-6 py-10 shadow-sm sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 top-0 h-56 w-56 rounded-full bg-path/15 blur-3xl animate-soft-pulse" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-48 w-48 rounded-full bg-ember/20 blur-3xl" />
          <div className="relative max-w-3xl animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-path">
              Proposal factory → delivery backlog
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl md:text-6xl">
              Project Factory
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Take a reviewed technical plan and estimate from proposal-factory,
              generate epics, features, stories, and a timeline, then let teams
              work and reshape every artifact in the UI.
            </p>
          </div>
        </section>

        <ImportPanel />

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Product plans
            </h2>
            <p className="text-sm text-muted-foreground">
              {plans.length} saved
            </p>
          </div>
          <PlanList initialPlans={plans} />
        </section>
      </main>
    </div>
  );
}
