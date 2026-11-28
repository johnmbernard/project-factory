"use client";

import type { Epic, ProductPlan } from "@/lib/types";
import { statusTone, STATUS_LABELS } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function pct(start: number, end: number, total: number) {
  const safe = Math.max(total, 1);
  const left = Math.max(0, Math.min(100, (start / safe) * 100));
  const width = Math.max(2, Math.min(100 - left, ((end - start) / safe) * 100));
  return { left, width };
}

export function TimelineView({
  plan,
  onEditEpic,
}: {
  plan: ProductPlan;
  onEditEpic: (epic: Epic) => void;
}) {
  const total = Math.max(plan.calendarWeeks, 1);
  const ticks = Array.from({ length: Math.floor(total) + 1 }, (_, i) => i);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold text-ink">
            Delivery timeline
          </h3>
          <p className="text-sm text-muted-foreground">
            Epic bars come from proposal-factory estimate windows ({plan.startDate}{" "}
            → {plan.endDate}).
          </p>
        </div>
        <p className="font-mono text-xs text-muted-foreground">
          Critical path: {plan.criticalPath.join(" → ") || "n/a"}
        </p>
      </div>

      <div className="panel-surface overflow-x-auto rounded-2xl p-4">
        <div className="mb-3 flex min-w-[640px] border-b border-border/70 pb-2 text-[11px] uppercase tracking-wide text-muted-foreground">
          <div className="w-48 shrink-0 pr-3">Epic</div>
          <div className="relative flex-1">
            {ticks.map((tick) => (
              <span
                key={tick}
                className="absolute -translate-x-1/2"
                style={{ left: `${(tick / total) * 100}%` }}
              >
                W{tick}
              </span>
            ))}
          </div>
        </div>

        <ul className="min-w-[640px] space-y-3">
          {plan.epics.map((epic, index) => {
            const bar = pct(epic.startWeek, epic.endWeek, total);
            const onPath = plan.criticalPath.includes(
              epic.sourceComponentId || ""
            );
            return (
              <li key={epic.id} className="flex items-center gap-3">
                <div className="w-48 shrink-0">
                  <button
                    type="button"
                    className="text-left text-sm font-medium text-ink hover:text-path"
                    onClick={() => onEditEpic(epic)}
                  >
                    {epic.title}
                  </button>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <Badge
                      variant="outline"
                      className={statusTone(epic.status)}
                    >
                      {STATUS_LABELS[epic.status]}
                    </Badge>
                    {onPath ? (
                      <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-900">
                        Critical path
                      </Badge>
                    ) : null}
                  </div>
                </div>
                <div className="relative h-10 flex-1 rounded-xl bg-lane">
                  <div
                    className={`absolute top-1.5 h-7 origin-left animate-bar-grow rounded-lg ${
                      onPath ? "bg-path" : "bg-slate-400/80"
                    }`}
                    style={{
                      left: `${bar.left}%`,
                      width: `${bar.width}%`,
                      animationDelay: `${index * 70}ms`,
                    }}
                    title={`W${epic.startWeek.toFixed(1)}–W${epic.endWeek.toFixed(1)}`}
                  />
                </div>
                <Button variant="ghost" size="sm" onClick={() => onEditEpic(epic)}>
                  Edit
                </Button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
