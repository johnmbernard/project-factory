"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FEATURE_KIND_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  priorityTone,
  statusTone,
} from "@/lib/labels";
import type { Epic, Feature, ProductPlan, Story } from "@/lib/types";

export function HierarchyView({
  plan,
  onEditEpic,
  onEditFeature,
  onEditStory,
  onCreateFeature,
  onCreateStory,
}: {
  plan: ProductPlan;
  onEditEpic: (epic: Epic) => void;
  onEditFeature: (feature: Feature) => void;
  onEditStory: (story: Story) => void;
  onCreateFeature: (epicId: string) => void;
  onCreateStory: (featureId: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-display text-xl font-semibold text-ink">
          Plan hierarchy
        </h3>
        <p className="text-sm text-muted-foreground">
          Epics from components, features from named size items, stories for
          team delivery. Create, edit, or delete any level.
        </p>
      </div>

      <ul className="space-y-4">
        {plan.epics.map((epic) => {
          const features = plan.features
            .filter((f) => f.epicId === epic.id)
            .sort((a, b) => a.order - b.order);
          return (
            <li
              key={epic.id}
              className="panel-surface overflow-hidden rounded-2xl"
            >
              <div className="flex flex-col gap-3 border-b border-border/60 bg-white/50 px-4 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-path/10 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide text-path">
                      Epic
                      {epic.sourceComponentId
                        ? ` · ${epic.sourceComponentId}`
                        : ""}
                    </span>
                    <Badge
                      variant="outline"
                      className={statusTone(epic.status)}
                    >
                      {STATUS_LABELS[epic.status]}
                    </Badge>
                  </div>
                  <h4 className="mt-2 font-display text-lg font-semibold text-ink">
                    {epic.title}
                  </h4>
                  <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">
                    {epic.description || "No description"}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {epic.startDate} → {epic.endDate}
                    {epic.effortPm != null ? ` · ${epic.effortPm} PM` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => onCreateFeature(epic.id)}
                  >
                    Add feature
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onEditEpic(epic)}
                  >
                    Edit
                  </Button>
                </div>
              </div>

              <ul className="divide-y divide-border/50">
                {features.map((feature) => {
                  const stories = plan.stories
                    .filter((s) => s.featureId === feature.id)
                    .sort((a, b) => a.order - b.order);
                  return (
                    <li key={feature.id} className="px-4 py-3 sm:px-5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                              Feature
                            </span>
                            <Badge variant="outline">
                              {FEATURE_KIND_LABELS[feature.kind]}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={statusTone(feature.status)}
                            >
                              {STATUS_LABELS[feature.status]}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm font-medium text-ink">
                            {feature.title}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {feature.description || "No description"}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="xs"
                            variant="secondary"
                            onClick={() => onCreateStory(feature.id)}
                          >
                            Add story
                          </Button>
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => onEditFeature(feature)}
                          >
                            Edit
                          </Button>
                        </div>
                      </div>

                      <ul className="mt-3 space-y-2 border-l border-border/70 pl-3">
                        {stories.map((story) => (
                          <li
                            key={story.id}
                            className="flex flex-col gap-2 rounded-lg bg-lane/60 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm text-ink">
                                {story.title}
                              </p>
                              <div className="mt-1 flex flex-wrap gap-1">
                                <Badge
                                  variant="outline"
                                  className={statusTone(story.status)}
                                >
                                  {STATUS_LABELS[story.status]}
                                </Badge>
                                <Badge
                                  variant="outline"
                                  className={priorityTone(story.priority)}
                                >
                                  {PRIORITY_LABELS[story.priority]}
                                </Badge>
                                <Badge variant="outline">
                                  {story.points} pts
                                </Badge>
                                <Badge variant="outline">{story.team}</Badge>
                              </div>
                            </div>
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={() => onEditStory(story)}
                            >
                              Edit
                            </Button>
                          </li>
                        ))}
                        {stories.length === 0 ? (
                          <li className="text-xs text-muted-foreground">
                            No stories yet.
                          </li>
                        ) : null}
                      </ul>
                    </li>
                  );
                })}
                {features.length === 0 ? (
                  <li className="px-4 py-6 text-sm text-muted-foreground">
                    No features in this epic.
                  </li>
                ) : null}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
