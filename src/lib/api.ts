import type {
  ArtifactType,
  PlanSummary,
  ProductPlan,
  ProposalBundle,
} from "./types";

async function parse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchPlans(): Promise<PlanSummary[]> {
  return parse(await fetch("/api/plans", { cache: "no-store" }));
}

export async function fetchPlan(id: string): Promise<ProductPlan> {
  return parse(await fetch(`/api/plans/${id}`, { cache: "no-store" }));
}

export async function createPlanFromProposal(
  bundle: ProposalBundle
): Promise<ProductPlan> {
  return parse(
    await fetch("/api/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bundle),
    })
  );
}

export async function updatePlan(
  id: string,
  patch: Partial<ProductPlan>
): Promise<ProductPlan> {
  return parse(
    await fetch(`/api/plans/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    })
  );
}

export async function removePlan(id: string): Promise<void> {
  await parse(await fetch(`/api/plans/${id}`, { method: "DELETE" }));
}

export async function mutateArtifact(
  planId: string,
  input: {
    type: ArtifactType;
    action?: "upsert" | "delete";
    id?: string;
    payload?: Record<string, unknown>;
  }
): Promise<ProductPlan> {
  return parse(
    await fetch(`/api/plans/${planId}/artifacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
  );
}
