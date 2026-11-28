"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createPlanFromProposal } from "@/lib/api";
import type { ProposalEstimate, ProposalPlan } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

async function readJsonFile(file: File) {
  const text = await file.text();
  return JSON.parse(text);
}

export function ImportPanel() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [paste, setPaste] = useState("");
  const [plan, setPlan] = useState<ProposalPlan | null>(null);
  const [estimate, setEstimate] = useState<ProposalEstimate | null>(null);
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  function run(task: () => Promise<void>) {
    setError(null);
    startTransition(async () => {
      try {
        await task();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Import failed");
      }
    });
  }

  async function importBundle(
    nextPlan: ProposalPlan,
    nextEstimate?: ProposalEstimate | null
  ) {
    const created = await createPlanFromProposal({
      plan: nextPlan,
      estimate: nextEstimate ?? null,
      startDate,
    });
    router.push(`/plans/${created.id}`);
  }

  return (
    <section className="panel-surface animate-fade-up rounded-2xl p-5 shadow-sm sm:p-7">
      <div className="max-w-2xl">
        <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Import a proposal-factory plan
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Drop in the technical plan JSON and optional estimate. Project Factory
          maps components to epics, named size items to features, and spins up
          stories teams can move across the board.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="startDate">Plan start date</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="planFile">Technical plan JSON</Label>
            <Input
              id="planFile"
              type="file"
              accept="application/json,.json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                run(async () => {
                  const loaded = (await readJsonFile(file)) as ProposalPlan;
                  if (!Array.isArray(loaded.components)) {
                    throw new Error("Plan JSON must include a components array.");
                  }
                  setPlan(loaded);
                  setPaste(JSON.stringify(loaded, null, 2));
                });
              }}
            />
            {plan ? (
              <p className="text-xs text-path">
                Loaded “{plan.plan_title}” · {plan.components.length} components
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimateFile">Estimate JSON (optional)</Label>
            <Input
              id="estimateFile"
              type="file"
              accept="application/json,.json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                run(async () => {
                  const loaded = (await readJsonFile(file)) as ProposalEstimate;
                  setEstimate(loaded);
                });
              }}
            />
            {estimate ? (
              <p className="text-xs text-path">
                Estimate loaded
                {estimate.calendar_weeks != null
                  ? ` · ${estimate.calendar_weeks} weeks`
                  : ""}
              </p>
            ) : null}
          </div>

          <Button
            disabled={pending || !plan}
            onClick={() =>
              run(async () => {
                if (!plan) throw new Error("Load a technical plan first.");
                await importBundle(plan, estimate);
              })
            }
          >
            {pending ? "Building plan…" : "Generate product plan"}
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="paste">Or paste plan / {`{ plan, estimate }`}</Label>
          <Textarea
            id="paste"
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            className="min-h-48 font-mono text-xs"
            placeholder='{"plan_title":"...","components":[...]}'
          />
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="secondary"
              disabled={pending || !paste.trim()}
              onClick={() =>
                run(async () => {
                  const parsed = JSON.parse(paste);
                  if (parsed.plan && parsed.plan.components) {
                    await importBundle(parsed.plan, parsed.estimate ?? null);
                    return;
                  }
                  await importBundle(parsed as ProposalPlan, estimate);
                })
              }
            >
              Generate from paste
            </Button>
            <Button
              variant="outline"
              disabled={pending}
              onClick={() =>
                run(async () => {
                  const [planRes, estimateRes] = await Promise.all([
                    fetch("/samples/plan.json"),
                    fetch("/samples/estimate.json"),
                  ]);
                  if (!planRes.ok || !estimateRes.ok) {
                    throw new Error("Could not load the proposal-factory sample.");
                  }
                  const samplePlan = (await planRes.json()) as ProposalPlan;
                  const sampleEstimate =
                    (await estimateRes.json()) as ProposalEstimate;
                  setPlan(samplePlan);
                  setEstimate(sampleEstimate);
                  setPaste(JSON.stringify(samplePlan, null, 2));
                  await importBundle(samplePlan, sampleEstimate);
                })
              }
            >
              Use Proposal Factory sample
            </Button>
          </div>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </p>
      ) : null}
    </section>
  );
}
