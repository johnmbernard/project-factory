import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import {
  getPlan,
  removeEpic,
  removeFeature,
  removeStory,
  upsertEpic,
  upsertFeature,
  upsertStory,
} from "@/lib/store";
import type {
  ArtifactStatus,
  Epic,
  Feature,
  FeatureKind,
  Priority,
  Story,
  StoryKind,
} from "@/lib/types";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

type ArtifactBody = {
  type: "epic" | "feature" | "story";
  action?: "upsert" | "delete";
  id?: string;
  payload?: Record<string, unknown>;
};

function stamp() {
  return new Date().toISOString();
}

export async function POST(request: NextRequest, context: Ctx) {
  let planId: string;
  try {
    ({ id: planId } = await context.params);
  } catch {
    return NextResponse.json({ error: "Invalid plan id" }, { status: 400 });
  }

  let plan;
  try {
    plan = await getPlan(planId);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Invalid plan")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
  if (!plan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  const body = (await request.json()) as ArtifactBody;
  const action = body.action ?? "upsert";

  if (action === "delete") {
    if (!body.id) {
      return NextResponse.json({ error: "id required" }, { status: 400 });
    }
    let next = null;
    if (body.type === "epic") next = await removeEpic(planId, body.id);
    if (body.type === "feature") next = await removeFeature(planId, body.id);
    if (body.type === "story") next = await removeStory(planId, body.id);
    if (!next) {
      return NextResponse.json({ error: "Delete failed" }, { status: 404 });
    }
    return NextResponse.json(next);
  }

  const payload = body.payload ?? {};
  const now = stamp();

  if (body.type === "epic") {
    const existing = body.id
      ? plan.epics.find((e) => e.id === body.id)
      : undefined;
    const epic: Epic = {
      id: body.id || uuid(),
      planId,
      sourceComponentId: (payload.sourceComponentId as string) || existing?.sourceComponentId,
      title: String(payload.title ?? existing?.title ?? "New epic"),
      description: String(payload.description ?? existing?.description ?? ""),
      status: (payload.status as ArtifactStatus) || existing?.status || "backlog",
      startWeek: Number(payload.startWeek ?? existing?.startWeek ?? 0),
      endWeek: Number(payload.endWeek ?? existing?.endWeek ?? 2),
      startDate: String(payload.startDate ?? existing?.startDate ?? plan.startDate),
      endDate: String(payload.endDate ?? existing?.endDate ?? plan.endDate),
      dependsOn: (payload.dependsOn as string[]) || existing?.dependsOn || [],
      order: Number(payload.order ?? existing?.order ?? plan.epics.length),
      effortPm:
        payload.effortPm === undefined
          ? existing?.effortPm
          : Number(payload.effortPm),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    const next = await upsertEpic(planId, epic);
    return NextResponse.json(next);
  }

  if (body.type === "feature") {
    const existing = body.id
      ? plan.features.find((f) => f.id === body.id)
      : undefined;
    const epicId = String(payload.epicId ?? existing?.epicId ?? "");
    if (!epicId || !plan.epics.some((e) => e.id === epicId)) {
      return NextResponse.json({ error: "Valid epicId required" }, { status: 400 });
    }
    const feature: Feature = {
      id: body.id || uuid(),
      planId,
      epicId,
      title: String(payload.title ?? existing?.title ?? "New feature"),
      description: String(payload.description ?? existing?.description ?? ""),
      kind: (payload.kind as FeatureKind) || existing?.kind || "feature",
      status: (payload.status as ArtifactStatus) || existing?.status || "backlog",
      order: Number(payload.order ?? existing?.order ?? plan.features.length),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    const next = await upsertFeature(planId, feature);
    return NextResponse.json(next);
  }

  if (body.type === "story") {
    const existing = body.id
      ? plan.stories.find((s) => s.id === body.id)
      : undefined;
    const featureId = String(payload.featureId ?? existing?.featureId ?? "");
    const feature = plan.features.find((f) => f.id === featureId);
    if (!feature) {
      return NextResponse.json(
        { error: "Valid featureId required" },
        { status: 400 }
      );
    }
    const story: Story = {
      id: body.id || uuid(),
      planId,
      epicId: feature.epicId,
      featureId,
      title: String(payload.title ?? existing?.title ?? "New story"),
      description: String(payload.description ?? existing?.description ?? ""),
      kind: (payload.kind as StoryKind) || existing?.kind || "custom",
      status: (payload.status as ArtifactStatus) || existing?.status || "backlog",
      priority: (payload.priority as Priority) || existing?.priority || "P3",
      points: Number(payload.points ?? existing?.points ?? 3),
      team: String(payload.team ?? existing?.team ?? "Product Engineering"),
      order: Number(payload.order ?? existing?.order ?? plan.stories.length),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    const next = await upsertStory(planId, story);
    return NextResponse.json(next);
  }

  return NextResponse.json({ error: "Unknown artifact type" }, { status: 400 });
}
