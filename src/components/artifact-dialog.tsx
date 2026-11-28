"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FEATURE_KIND_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUS_ORDER,
} from "@/lib/labels";
import type {
  ArtifactStatus,
  ArtifactType,
  Epic,
  Feature,
  FeatureKind,
  Priority,
  ProductPlan,
  Story,
  StoryKind,
} from "@/lib/types";

export type ArtifactDraft =
  | { type: "epic"; mode: "create" | "edit"; value?: Partial<Epic> }
  | { type: "feature"; mode: "create" | "edit"; value?: Partial<Feature> }
  | { type: "story"; mode: "create" | "edit"; value?: Partial<Story> };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draft: ArtifactDraft | null;
  plan: ProductPlan;
  onSave: (input: {
    type: ArtifactType;
    id?: string;
    payload: Record<string, unknown>;
  }) => Promise<void>;
  onDelete?: (input: { type: ArtifactType; id: string }) => Promise<void>;
};

export function ArtifactDialog({
  open,
  onOpenChange,
  draft,
  plan,
  onSave,
  onDelete,
}: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ArtifactStatus>("backlog");
  const [kind, setKind] = useState<FeatureKind>("feature");
  const [storyKind, setStoryKind] = useState<StoryKind>("custom");
  const [priority, setPriority] = useState<Priority>("P3");
  const [points, setPoints] = useState(3);
  const [team, setTeam] = useState("Product Engineering");
  const [epicId, setEpicId] = useState("");
  const [featureId, setFeatureId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!draft) return;
    setTitle(String(draft.value?.title ?? ""));
    setDescription(String(draft.value?.description ?? ""));
    setStatus((draft.value?.status as ArtifactStatus) || "backlog");
    if (draft.type === "feature") {
      const value = draft.value ?? {};
      setKind((value.kind as FeatureKind) || "feature");
      setEpicId(String(value.epicId ?? plan.epics[0]?.id ?? ""));
    }
    if (draft.type === "story") {
      const value = draft.value ?? {};
      setStoryKind((value.kind as StoryKind) || "custom");
      setPriority((value.priority as Priority) || "P3");
      setPoints(Number(value.points ?? 3));
      setTeam(String(value.team ?? "Product Engineering"));
      setFeatureId(String(value.featureId ?? plan.features[0]?.id ?? ""));
    }
    if (draft.type === "epic") {
      const value = draft.value ?? {};
      setStartDate(String(value.startDate ?? plan.startDate));
      setEndDate(String(value.endDate ?? plan.endDate));
    }
    setError(null);
  }, [draft, plan]);

  if (!draft) return null;

  const heading =
    draft.mode === "create"
      ? `Create ${draft.type}`
      : `Edit ${draft.type}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{heading}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-24"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as ArtifactStatus)}
            >
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          {draft.type === "epic" ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          ) : null}

          {draft.type === "feature" ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="epicId">Epic</Label>
                <select
                  id="epicId"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={epicId}
                  onChange={(e) => setEpicId(e.target.value)}
                >
                  {plan.epics.map((epic) => (
                    <option key={epic.id} value={epic.id}>
                      {epic.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="kind">Kind</Label>
                <select
                  id="kind"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={kind}
                  onChange={(e) => setKind(e.target.value as FeatureKind)}
                >
                  {Object.entries(FEATURE_KIND_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : null}

          {draft.type === "story" ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="featureId">Feature</Label>
                <select
                  id="featureId"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={featureId}
                  onChange={(e) => setFeatureId(e.target.value)}
                >
                  {plan.features.map((feature) => (
                    <option key={feature.id} value={feature.id}>
                      {feature.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <select
                    id="priority"
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                  >
                    {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="points">Points</Label>
                  <Input
                    id="points"
                    type="number"
                    min={1}
                    value={points}
                    onChange={(e) => setPoints(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="team">Team</Label>
                <Input
                  id="team"
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storyKind">Story kind</Label>
                <select
                  id="storyKind"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={storyKind}
                  onChange={(e) => setStoryKind(e.target.value as StoryKind)}
                >
                  <option value="implement">Implement</option>
                  <option value="verify">Verify</option>
                  <option value="integrate">Integrate</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </>
          ) : null}

          {error ? (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {error}
            </p>
          ) : null}
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          {draft.mode === "edit" && draft.value?.id && onDelete ? (
            <Button
              variant="destructive"
              disabled={busy}
              onClick={async () => {
                if (!draft.value?.id) return;
                if (!confirm(`Delete this ${draft.type}?`)) return;
                setBusy(true);
                setError(null);
                try {
                  await onDelete({ type: draft.type, id: draft.value.id });
                  onOpenChange(false);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Delete failed");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={busy || !title.trim()}
              onClick={async () => {
                setBusy(true);
                setError(null);
                try {
                  const payload: Record<string, unknown> = {
                    title: title.trim(),
                    description,
                    status,
                  };
                  if (draft.type === "epic") {
                    payload.startDate = startDate;
                    payload.endDate = endDate;
                  }
                  if (draft.type === "feature") {
                    payload.epicId = epicId;
                    payload.kind = kind;
                  }
                  if (draft.type === "story") {
                    payload.featureId = featureId;
                    payload.kind = storyKind;
                    payload.priority = priority;
                    payload.points = points;
                    payload.team = team;
                  }
                  await onSave({
                    type: draft.type,
                    id: draft.mode === "edit" ? draft.value?.id : undefined,
                    payload,
                  });
                  onOpenChange(false);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Save failed");
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "Saving…" : "Save"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
