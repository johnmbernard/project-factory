"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUS_ORDER,
  priorityTone,
} from "@/lib/labels";
import type { ArtifactStatus, ProductPlan, Story } from "@/lib/types";

export function BoardView({
  plan,
  onEditStory,
  onMoveStory,
}: {
  plan: ProductPlan;
  onEditStory: (story: Story) => void;
  onMoveStory: (storyId: string, status: ArtifactStatus) => Promise<void>;
}) {
  const [teamFilter, setTeamFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const teams = useMemo(() => {
    return Array.from(new Set(plan.stories.map((s) => s.team))).sort();
  }, [plan.stories]);

  const stories = plan.stories.filter(
    (s) => teamFilter === "all" || s.team === teamFilter
  );

  const featureTitle = (featureId: string) =>
    plan.features.find((f) => f.id === featureId)?.title || "Feature";

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-xl font-semibold text-ink">
            Team story board
          </h3>
          <p className="text-sm text-muted-foreground">
            Move generated stories through delivery. Edit any card to reshape
            scope.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="teamFilter" className="text-xs text-muted-foreground">
            Team
          </label>
          <select
            id="teamFilter"
            className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
          >
            <option value="all">All teams</option>
            {teams.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {STATUS_ORDER.map((status) => {
          const column = stories
            .filter((s) => s.status === status)
            .sort((a, b) => a.order - b.order);
          return (
            <section
              key={status}
              className="rounded-2xl border border-border/70 bg-white/55 p-3"
            >
              <header className="mb-3 flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-ink">
                  {STATUS_LABELS[status]}
                </h4>
                <span className="rounded-full bg-lane px-2 py-0.5 text-xs text-muted-foreground">
                  {column.length}
                </span>
              </header>
              <ul className="space-y-2">
                {column.map((story) => (
                  <li
                    key={story.id}
                    className="rounded-xl border border-border/80 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-path/40"
                  >
                    <button
                      type="button"
                      className="w-full text-left"
                      onClick={() => onEditStory(story)}
                    >
                      <p className="text-sm font-medium leading-snug text-ink">
                        {story.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {featureTitle(story.featureId)}
                      </p>
                    </button>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <Badge
                        variant="outline"
                        className={priorityTone(story.priority)}
                      >
                        {PRIORITY_LABELS[story.priority]}
                      </Badge>
                      <Badge variant="outline">{story.points} pts</Badge>
                      <Badge variant="outline">{story.team}</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {STATUS_ORDER.filter((s) => s !== story.status).map(
                        (next) => (
                          <Button
                            key={next}
                            size="xs"
                            variant="ghost"
                            disabled={busyId === story.id}
                            onClick={async () => {
                              setBusyId(story.id);
                              try {
                                await onMoveStory(story.id, next);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                          >
                            → {STATUS_LABELS[next]}
                          </Button>
                        )
                      )}
                    </div>
                  </li>
                ))}
                {column.length === 0 ? (
                  <li className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                    Empty
                  </li>
                ) : null}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
