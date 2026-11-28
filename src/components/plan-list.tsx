"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { removePlan } from "@/lib/api";
import type { PlanSummary } from "@/lib/types";
import { Button } from "@/components/ui/button";

export function PlanList({ initialPlans }: { initialPlans: PlanSummary[] }) {
  const router = useRouter();
  const [plans, setPlans] = useState(initialPlans);
  const [busyId, setBusyId] = useState<string | null>(null);

  if (plans.length === 0) {
    return (
      <div className="panel-surface rounded-2xl px-5 py-10 text-center text-muted-foreground">
        No product plans yet. Import a proposal-factory plan to get started.
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {plans.map((plan, index) => {
        const progress =
          plan.storyCount === 0
            ? 0
            : Math.round((plan.doneStories / plan.storyCount) * 100);
        return (
          <li
            key={plan.id}
            className="panel-surface animate-fade-up rounded-2xl p-4 sm:p-5"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <Link
                  href={`/plans/${plan.id}`}
                  className="font-display text-xl font-semibold text-ink hover:text-path"
                >
                  {plan.title}
                </Link>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {plan.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>
                    {plan.epicCount} epics · {plan.featureCount} features ·{" "}
                    {plan.storyCount} stories
                  </span>
                  <span>
                    {plan.startDate} → {plan.endDate} ({plan.calendarWeeks} wks)
                  </span>
                  <span>{progress}% stories done</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-lane">
                  <div
                    className="h-full origin-left animate-bar-grow rounded-full bg-path"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  href={`/plans/${plan.id}`}
                  className="inline-flex h-8 items-center rounded-lg bg-secondary px-2.5 text-sm font-medium text-secondary-foreground hover:bg-muted"
                >
                  Open
                </Link>
                <Button
                  variant="outline"
                  disabled={busyId === plan.id}
                  onClick={async () => {
                    if (!confirm(`Delete “${plan.title}”?`)) return;
                    setBusyId(plan.id);
                    try {
                      await removePlan(plan.id);
                      setPlans((prev) => prev.filter((p) => p.id !== plan.id));
                      router.refresh();
                    } finally {
                      setBusyId(null);
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
