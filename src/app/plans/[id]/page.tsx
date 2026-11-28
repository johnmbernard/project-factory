import { notFound } from "next/navigation";
import { PlanWorkspace } from "@/components/plan-workspace";
import { getPlan } from "@/lib/store";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function PlanPage({ params }: Props) {
  const { id } = await params;
  let plan;
  try {
    plan = await getPlan(id);
  } catch {
    notFound();
  }
  if (!plan) notFound();
  return <PlanWorkspace initialPlan={plan} />;
}
