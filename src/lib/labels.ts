import type { ArtifactStatus, FeatureKind, Priority } from "./types";

export const STATUS_LABELS: Record<ArtifactStatus, string> = {
  backlog: "Backlog",
  ready: "Ready",
  in_progress: "In progress",
  review: "Review",
  done: "Done",
};

export const STATUS_ORDER: ArtifactStatus[] = [
  "backlog",
  "ready",
  "in_progress",
  "review",
  "done",
];

export const FEATURE_KIND_LABELS: Record<FeatureKind, string> = {
  feature: "Feature",
  interface: "Interface",
  data_store: "Data store",
  data_flow: "Data flow",
  external_system: "External system",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  P1: "P1",
  P2: "P2",
  P3: "P3",
};

export function statusTone(status: ArtifactStatus): string {
  switch (status) {
    case "done":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "in_progress":
      return "bg-sky-100 text-sky-900 border-sky-200";
    case "review":
      return "bg-amber-100 text-amber-900 border-amber-200";
    case "ready":
      return "bg-indigo-100 text-indigo-900 border-indigo-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function priorityTone(priority: Priority): string {
  switch (priority) {
    case "P1":
      return "bg-rose-100 text-rose-800 border-rose-200";
    case "P2":
      return "bg-orange-100 text-orange-900 border-orange-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}
