import Link from "next/link";

export function SiteHeader({
  subtitle,
  actions,
}: {
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="relative z-20 border-b border-border/70 bg-white/55 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <Link href="/" className="group inline-flex items-baseline gap-2">
            <span className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Project Factory
            </span>
            <span className="hidden text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground sm:inline">
              from proposal to backlog
            </span>
          </Link>
          {subtitle ? (
            <p className="mt-1 truncate text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
