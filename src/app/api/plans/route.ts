import { NextRequest, NextResponse } from "next/server";
import { generateProductPlan } from "@/lib/generator";
import { listPlans, savePlan } from "@/lib/store";
import type { ProposalBundle, ProposalEstimate, ProposalPlan } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const plans = await listPlans();
  return NextResponse.json(plans);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<ProposalBundle> & {
      plan?: ProposalPlan;
      estimate?: ProposalEstimate | null;
      startDate?: string;
    };

    if (!body.plan || !Array.isArray(body.plan.components)) {
      return NextResponse.json(
        { error: "A proposal-factory technical plan with components is required." },
        { status: 400 }
      );
    }

    const productPlan = generateProductPlan({
      plan: body.plan,
      estimate: body.estimate ?? null,
      chunk: body.chunk,
      startDate: body.startDate,
    });

    const saved = await savePlan(productPlan);
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create plan";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
