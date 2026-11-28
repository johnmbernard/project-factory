import { NextRequest, NextResponse } from "next/server";
import { deletePlan, getPlan, savePlan } from "@/lib/store";
import type { ProductPlan } from "@/lib/types";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Ctx) {
  const { id } = await context.params;
  const plan = await getPlan(id);
  if (!plan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }
  return NextResponse.json(plan);
}

export async function PUT(request: NextRequest, context: Ctx) {
  const { id } = await context.params;
  const existing = await getPlan(id);
  if (!existing) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  const body = (await request.json()) as Partial<ProductPlan>;
  const next: ProductPlan = {
    ...existing,
    ...body,
    id: existing.id,
    epics: body.epics ?? existing.epics,
    features: body.features ?? existing.features,
    stories: body.stories ?? existing.stories,
    sourcePlan: body.sourcePlan ?? existing.sourcePlan,
    sourceEstimate:
      body.sourceEstimate === undefined
        ? existing.sourceEstimate
        : body.sourceEstimate,
  };

  const saved = await savePlan(next);
  return NextResponse.json(saved);
}

export async function DELETE(_request: NextRequest, context: Ctx) {
  const { id } = await context.params;
  const ok = await deletePlan(id);
  if (!ok) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
