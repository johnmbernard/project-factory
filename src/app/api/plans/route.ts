import { NextRequest, NextResponse } from "next/server";
import { generateProductPlan } from "@/lib/generator";
import { listPlans, savePlan } from "@/lib/store";
import type { ProposalBundle, ProposalEstimate, ProposalPlan } from "@/lib/types";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 1_500_000;

export async function GET() {
  const plans = await listPlans();
  return NextResponse.json(plans);
}

export async function POST(request: NextRequest) {
  try {
    const contentLength = Number(request.headers.get("content-length") || "0");
    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Import payload is too large." },
        { status: 413 }
      );
    }

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Import payload is too large." },
        { status: 413 }
      );
    }

    const body = JSON.parse(raw) as Partial<ProposalBundle> & {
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
    const message =
      error instanceof Error ? error.message : "Failed to create plan";
    const status =
      message.includes("at most") ||
      message.includes("required") ||
      message.includes("Invalid")
        ? 400
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
