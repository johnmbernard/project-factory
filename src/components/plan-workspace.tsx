"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArtifactDialog, type ArtifactDraft } from "@/components/artifact-dialog";
import { BoardView } from "@/components/board-view";
import { HierarchyView } from "@/components/hierarchy-view";
import { SiteHeader } from "@/components/site-header";
import { TimelineView } from "@/components/timeline-view";
import { Button } from "@/components/ui/button";
import { mutateArtifact, updatePlan } from "@/lib/api";
import { cn } from "@/lib/utils";
import type {
  ArtifactStatus,
  ArtifactType,
  Epic,
  Feature,
  ProductPlan,
  Story,
} from "@/lib/types";

type PlanTab = "timeline" | "board" | "hierarchy";

export function PlanWorkspace({ initialPlan }: { initialPlan: ProductPlan }) {
  const [plan, setPlan] = useState(initialPlan);
  const [draft, setDraft] = useState<ArtifactDraft | null>(null);
  const [open, setOpen] = useState(false);
  const [savingMeta, setSavingMeta] = useState(false);
  const [tab, setTab] = useState<PlanTab>("timeline");

  const counts = useMemo(
    () => ({
      epics: plan.epics.length,
      features: plan.features.length,
      stories: plan.stories.length,
      done: plan.stories.filter((s) => s.status === "done").length,
    }),
    [plan]
  );

  function openDraft(next: ArtifactDraft) {
    setDraft(next);
    setOpen(true);
  }

  async function saveArtifact(input: {
    type: ArtifactType;
    id?: string;
    payload: Record<string, unknown>;
  }) {
    const next = await mutateArtifact(plan.id, {
      type: input.type,
      action: "upsert",
      id: input.id,
      payload: input.payload,
    });
    setPlan(next);
  }

  async function deleteArtifact(input: { type: ArtifactType; id: string }) {
    const next = await mutateArtifact(plan.id, {
      type: input.type,
      action: "delete",
      id: input.id,
    });
    setPlan(next);
  }

  async function moveStory(storyId: string, status: ArtifactStatus) {
    const story = plan.stories.find((s) => s.id === storyId);
    if (!story) return;
    const next = await mutateArtifact(plan.id, {
      type: "story",
      action: "upsert",
      id: storyId,
      payload: { ...story, status },
    });
    setPlan(next);
  }

  return (
    <div className="grain min-h-screen">
      <SiteHeader
        subtitle={plan.title}
        actions={
          <>
            <Link
              href="/"
              className="inline-flex h-8 items-center rounded-lg px-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              All plans
            </Link>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                openDraft({ type: "epic", mode: "create", value: {} })
              }
            >
              Add epic
            </Button>
          </>
        }
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <section className="panel-surface animate-fade-up rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-path">
                Product plan
              </p>
              <input
                className="mt-2 w-full bg-transparent font-display text-3xl font-semibold tracking-tight text-ink outline-none sm:text-4xl"
                value={plan.title}
                onChange={(e) =>
                  setPlan((prev) => ({ ...prev, title: e.target.value }))
                }
                onBlur={async () => {
                  setSavingMeta(true);
                  try {
                    const next = await updatePlan(plan.id, {
                      title: plan.title,
                      description: plan.description,
                    });
                    setPlan(next);
                  } finally {
                    setSavingMeta(false);
                  }
                }}
              />
              <textarea
                className="mt-3 w-full resize-none bg-transparent text-sm leading-relaxed text-muted-foreground outline-none"
                rows={3}
                value={plan.description}
                onChange={(e) =>
                  setPlan((prev) => ({ ...prev, description: e.target.value }))
                }
                onBlur={async () => {
                  setSavingMeta(true);
                  try {
                    const next = await updatePlan(plan.id, {
                      title: plan.title,
                      description: plan.description,
                    });
                    setPlan(next);
                  } finally {
                    setSavingMeta(false);
                  }
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              <Stat label="Epics" value={String(counts.epics)} />
              <Stat label="Features" value={String(counts.features)} />
              <Stat label="Stories" value={String(counts.stories)} />
              <Stat
                label="Done"
                value={`${counts.stories ? Math.round((counts.done / counts.stories) * 100) : 0}%`}
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
            <span>
              Timeline {plan.startDate} → {plan.endDate} ({plan.calendarWeeks}{" "}
              weeks)
            </span>
            {plan.totalEffortPm != null ? (
              <span>{plan.totalEffortPm} person-months</span>
            ) : null}
            {plan.totalCostUsd != null ? (
              <span>
                Est. ${Math.round(plan.totalCostUsd).toLocaleString()}
              </span>
            ) : null}
            <span>{savingMeta ? "Saving…" : "Edits autosave"}</span>
          </div>
        </section>

        <div className="space-y-4">
          <div className="inline-flex flex-wrap gap-1 rounded-xl bg-white/70 p-1 shadow-sm">
            {(
              [
                ["timeline", "Timeline"],
                ["board", "Story board"],
                ["hierarchy", "Artifacts"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition",
                  tab === id
                    ? "bg-path text-white shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "timeline" ? (
            <div className="animate-fade-up">
              <TimelineView
                plan={plan}
                onEditEpic={(epic: Epic) =>
                  openDraft({ type: "epic", mode: "edit", value: epic })
                }
              />
            </div>
          ) : null}

          {tab === "board" ? (
            <div className="animate-fade-up">
              <BoardView
                plan={plan}
                onEditStory={(story: Story) =>
                  openDraft({ type: "story", mode: "edit", value: story })
                }
                onMoveStory={moveStory}
              />
            </div>
          ) : null}

          {tab === "hierarchy" ? (
            <div className="animate-fade-up">
              <HierarchyView
                plan={plan}
                onEditEpic={(epic) =>
                  openDraft({ type: "epic", mode: "edit", value: epic })
                }
                onEditFeature={(feature: Feature) =>
                  openDraft({ type: "feature", mode: "edit", value: feature })
                }
                onEditStory={(story) =>
                  openDraft({ type: "story", mode: "edit", value: story })
                }
                onCreateFeature={(epicId) =>
                  openDraft({
                    type: "feature",
                    mode: "create",
                    value: { epicId },
                  })
                }
                onCreateStory={(featureId) =>
                  openDraft({
                    type: "story",
                    mode: "create",
                    value: { featureId },
                  })
                }
              />
            </div>
          ) : null}
        </div>
      </main>

      <ArtifactDialog
        open={open}
        onOpenChange={setOpen}
        draft={draft}
        plan={plan}
        onSave={saveArtifact}
        onDelete={deleteArtifact}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-lane/80 px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="font-display text-xl font-semibold text-ink">{value}</p>
    </div>
  );
}
