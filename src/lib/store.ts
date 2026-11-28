import { promises as fs } from "fs";
import path from "path";
import type {
  ArtifactStatus,
  Epic,
  Feature,
  PlanSummary,
  ProductPlan,
  Story,
} from "./types";

const DATA_DIR = path.resolve(process.cwd(), "data", "plans");

/** Only plain UUIDs are accepted as plan file ids. */
const PLAN_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function assertSafePlanId(id: string): string {
  if (typeof id !== "string" || !PLAN_ID_RE.test(id)) {
    throw new Error("Invalid plan id");
  }
  return id;
}

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function planPath(id: string) {
  const safeId = assertSafePlanId(id);
  const resolved = path.resolve(DATA_DIR, `${safeId}.json`);
  if (path.dirname(resolved) !== DATA_DIR) {
    throw new Error("Invalid plan path");
  }
  return resolved;
}

function isInvalidIdError(error: unknown) {
  return error instanceof Error && error.message.startsWith("Invalid plan");
}

export async function listPlans(): Promise<PlanSummary[]> {
  await ensureDir();
  const files = await fs.readdir(DATA_DIR);
  const summaries: PlanSummary[] = [];

  for (const file of files) {
    if (!file.endsWith(".json")) continue;
    const id = file.slice(0, -".json".length);
    if (!PLAN_ID_RE.test(id)) continue;
    try {
      const raw = await fs.readFile(planPath(id), "utf8");
      const plan = JSON.parse(raw) as ProductPlan;
      summaries.push({
        id: plan.id,
        title: plan.title,
        description: plan.description,
        startDate: plan.startDate,
        endDate: plan.endDate,
        calendarWeeks: plan.calendarWeeks,
        epicCount: plan.epics.length,
        featureCount: plan.features.length,
        storyCount: plan.stories.length,
        doneStories: plan.stories.filter((s) => s.status === "done").length,
        updatedAt: plan.updatedAt,
      });
    } catch {
      // skip corrupt files
    }
  }

  return summaries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getPlan(id: string): Promise<ProductPlan | null> {
  try {
    const raw = await fs.readFile(planPath(id), "utf8");
    return JSON.parse(raw) as ProductPlan;
  } catch (error) {
    if (isInvalidIdError(error)) throw error;
    return null;
  }
}

export async function savePlan(plan: ProductPlan): Promise<ProductPlan> {
  await ensureDir();
  assertSafePlanId(plan.id);
  const next = { ...plan, updatedAt: new Date().toISOString() };
  await fs.writeFile(planPath(plan.id), JSON.stringify(next, null, 2), "utf8");
  return next;
}

export async function deletePlan(id: string): Promise<boolean> {
  try {
    await fs.unlink(planPath(id));
    return true;
  } catch (error) {
    if (isInvalidIdError(error)) throw error;
    return false;
  }
}

export async function upsertEpic(
  planId: string,
  epic: Epic
): Promise<ProductPlan | null> {
  const plan = await getPlan(planId);
  if (!plan) return null;
  const idx = plan.epics.findIndex((e) => e.id === epic.id);
  if (idx >= 0) plan.epics[idx] = epic;
  else plan.epics.push(epic);
  plan.epics.sort((a, b) => a.order - b.order);
  return savePlan(plan);
}

export async function removeEpic(
  planId: string,
  epicId: string
): Promise<ProductPlan | null> {
  const plan = await getPlan(planId);
  if (!plan) return null;
  plan.epics = plan.epics.filter((e) => e.id !== epicId);
  plan.features = plan.features.filter((f) => f.epicId !== epicId);
  plan.stories = plan.stories.filter((s) => s.epicId !== epicId);
  return savePlan(plan);
}

export async function upsertFeature(
  planId: string,
  feature: Feature
): Promise<ProductPlan | null> {
  const plan = await getPlan(planId);
  if (!plan) return null;
  const idx = plan.features.findIndex((f) => f.id === feature.id);
  if (idx >= 0) plan.features[idx] = feature;
  else plan.features.push(feature);
  plan.features.sort((a, b) => a.order - b.order);
  return savePlan(plan);
}

export async function removeFeature(
  planId: string,
  featureId: string
): Promise<ProductPlan | null> {
  const plan = await getPlan(planId);
  if (!plan) return null;
  plan.features = plan.features.filter((f) => f.id !== featureId);
  plan.stories = plan.stories.filter((s) => s.featureId !== featureId);
  return savePlan(plan);
}

export async function upsertStory(
  planId: string,
  story: Story
): Promise<ProductPlan | null> {
  const plan = await getPlan(planId);
  if (!plan) return null;
  const idx = plan.stories.findIndex((s) => s.id === story.id);
  if (idx >= 0) plan.stories[idx] = story;
  else plan.stories.push(story);
  plan.stories.sort((a, b) => a.order - b.order);
  return savePlan(plan);
}

export async function removeStory(
  planId: string,
  storyId: string
): Promise<ProductPlan | null> {
  const plan = await getPlan(planId);
  if (!plan) return null;
  plan.stories = plan.stories.filter((s) => s.id !== storyId);
  return savePlan(plan);
}

export async function updateStoryStatus(
  planId: string,
  storyId: string,
  status: ArtifactStatus
): Promise<ProductPlan | null> {
  const plan = await getPlan(planId);
  if (!plan) return null;
  const story = plan.stories.find((s) => s.id === storyId);
  if (!story) return null;
  story.status = status;
  story.updatedAt = new Date().toISOString();
  return savePlan(plan);
}
