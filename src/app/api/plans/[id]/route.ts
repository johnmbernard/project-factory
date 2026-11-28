import { NextRequest, NextResponse } from "next/server";
import { deletePlan, getPlan, savePlan } from "@/lib/store";
import type { ProductPlan } from "@/lib/types";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

function invalidIdResponse(error: unknown) {
  if (error instanceof Error && error.message.startsWith("Invalid plan")) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return null;
}

export async function GET(_request: NextRequest, context: Ctx) {
  try {
    const { id } = await context.params;
    const plan = await getPlan(id);
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }
    return NextResponse.json(plan);
  } catch (error) {
    return invalidIdResponse(error) ?? NextResponse.json(
      { error: "Failed to load plan" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: Ctx) {
  try {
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
  } catch (error) {
    return invalidIdResponse(error) ?? NextResponse.json(
      { error: "Failed to update plan" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: Ctx) {
  try {
    const { id } = await context.params;
    const ok = await deletePlan(id);
    if (!ok) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return invalidIdResponse(error) ?? NextResponse.json(
      { error: "Failed to delete plan" },
      { status: 500 }
    );
  }
}
