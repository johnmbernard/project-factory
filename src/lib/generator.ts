import { v4 as uuid } from "uuid";
import { addWeeks, formatISO, parseISO } from "date-fns";
import type {
  ArtifactStatus,
  Epic,
  Feature,
  FeatureKind,
  NamedItem,
  Priority,
  ProductPlan,
  ProposalBundle,
  ProposalComponent,
  ProposalEstimate,
  Story,
  StoryKind,
} from "./types";

function nowIso() {
  return new Date().toISOString();
}

function weekToDate(startDate: string, week: number) {
  return formatISO(addWeeks(parseISO(startDate), week), {
    representation: "date",
  });
}

function priorityForOrder(index: number, total: number): Priority {
  const ratio = total <= 1 ? 0 : index / (total - 1);
  if (ratio < 0.34) return "P1";
  if (ratio < 0.67) return "P2";
  return "P3";
}

function storyTemplates(
  kind: FeatureKind,
  item: NamedItem
): Array<{ kind: StoryKind; title: string; description: string; points: number }> {
  if (kind === "feature") {
    return [
      {
        kind: "implement",
        title: `Implement: ${item.title}`,
        description: `Build “${item.title}”. ${item.description}`,
        points: 3,
      },
      {
        kind: "verify",
        title: `Verify: ${item.title}`,
        description: `Prove “${item.title}” works with acceptance checks. ${item.description}`,
        points: 2,
      },
    ];
  }

  if (kind === "interface") {
    return [
      {
        kind: "integrate",
        title: `Wire interface: ${item.title}`,
        description: `Expose and document “${item.title}”. ${item.description}`,
        points: 3,
      },
    ];
  }

  if (kind === "data_store") {
    return [
      {
        kind: "implement",
        title: `Persist: ${item.title}`,
        description: `Stand up storage for “${item.title}”. ${item.description}`,
        points: 5,
      },
    ];
  }

  if (kind === "data_flow") {
    return [
      {
        kind: "integrate",
        title: `Move data: ${item.title}`,
        description: `Implement the flow “${item.title}”. ${item.description}`,
        points: 3,
      },
    ];
  }

  return [
    {
      kind: "integrate",
      title: `Connect: ${item.title}`,
      description: `Integrate external system “${item.title}”. ${item.description}`,
      points: 5,
    },
  ];
}

function collectNamed(
  component: ProposalComponent
): Array<{ kind: FeatureKind; item: NamedItem }> {
  const bags: Array<[FeatureKind, NamedItem[] | undefined]> = [
    ["feature", component.features],
    ["interface", component.interfaces],
    ["data_store", component.data_stores],
    ["data_flow", component.data_flows],
    ["external_system", component.external_systems],
  ];

  const out: Array<{ kind: FeatureKind; item: NamedItem }> = [];
  for (const [kind, items] of bags) {
    for (const item of items ?? []) {
      if (!item?.title?.trim()) continue;
      out.push({ kind, item });
    }
  }
  return out;
}

function teamForComponent(component: ProposalComponent): string {
  const type = (component.type || "coding").toLowerCase();
  if (type === "platform" || type === "integration") return "Platform";
  if (type === "other") return "Delivery";
  return "Product Engineering";
}

export const IMPORT_LIMITS = {
  maxComponents: 80,
  maxNamedItemsPerComponent: 120,
  maxNamedItemsTotal: 2500,
} as const;

export function assertImportWithinLimits(plan: ProposalBundle["plan"]) {
  if (!Array.isArray(plan.components)) {
    throw new Error("A technical plan with components is required.");
  }
  if (plan.components.length > IMPORT_LIMITS.maxComponents) {
    throw new Error(
      `Plans may include at most ${IMPORT_LIMITS.maxComponents} components.`
    );
  }

  let namedTotal = 0;
  for (const component of plan.components) {
    const named = collectNamed(component);
    if (named.length > IMPORT_LIMITS.maxNamedItemsPerComponent) {
      throw new Error(
        `Each component may include at most ${IMPORT_LIMITS.maxNamedItemsPerComponent} named size items.`
      );
    }
    namedTotal += named.length;
  }

  if (namedTotal > IMPORT_LIMITS.maxNamedItemsTotal) {
    throw new Error(
      `Plans may include at most ${IMPORT_LIMITS.maxNamedItemsTotal} named size items.`
    );
  }
}

export function generateProductPlan(bundle: ProposalBundle): ProductPlan {
  const plan = bundle.plan;
  assertImportWithinLimits(plan);
  const estimate = bundle.estimate ?? null;
  const startDate =
    bundle.startDate || formatISO(new Date(), { representation: "date" });
  const calendarWeeks = estimate?.calendar_weeks ?? 12;
  const endDate = weekToDate(startDate, calendarWeeks);
  const createdAt = nowIso();
  const planId = uuid();

  const windows = estimate?.windows ?? {};
  const componentEffort = estimate?.components ?? {};
  const criticalPath = estimate?.critical_path ?? plan.components.map((c) => c.id);

  const epicIdByComponent = new Map<string, string>();
  const epics: Epic[] = [];
  const features: Feature[] = [];
  const stories: Story[] = [];

  plan.components.forEach((component, epicIndex) => {
    const epicId = uuid();
    epicIdByComponent.set(component.id, epicId);
    const window = windows[component.id] ?? [
      epicIndex * (calendarWeeks / Math.max(plan.components.length, 1)),
      (epicIndex + 1) * (calendarWeeks / Math.max(plan.components.length, 1)),
    ];
    const startWeek = Number(window[0] ?? 0);
    const endWeek = Number(window[1] ?? startWeek + 2);
    const effortPm = componentEffort[component.id]?.effort_pm;

    epics.push({
      id: epicId,
      planId,
      sourceComponentId: component.id,
      title: component.name,
      description: component.approach || component.notes || "",
      status: "backlog",
      startWeek,
      endWeek,
      startDate: weekToDate(startDate, startWeek),
      endDate: weekToDate(startDate, endWeek),
      dependsOn: component.depends_on ?? [],
      order: epicIndex,
      effortPm,
      createdAt,
      updatedAt: createdAt,
    });

    const named = collectNamed(component);
    const team = teamForComponent(component);

    named.forEach((entry, featureIndex) => {
      const featureId = uuid();
      features.push({
        id: featureId,
        planId,
        epicId,
        title: entry.item.title,
        description: entry.item.description || "",
        kind: entry.kind,
        status: "backlog",
        order: featureIndex,
        createdAt,
        updatedAt: createdAt,
      });

      const templates = storyTemplates(entry.kind, entry.item);
      templates.forEach((template, storyIndex) => {
        stories.push({
          id: uuid(),
          planId,
          epicId,
          featureId,
          title: template.title,
          description: template.description,
          kind: template.kind,
          status: "backlog" as ArtifactStatus,
          priority: priorityForOrder(featureIndex, named.length),
          points: template.points,
          team,
          order: featureIndex * 10 + storyIndex,
          createdAt,
          updatedAt: createdAt,
        });
      });
    });
  });

  // Resolve dependsOn to epic titles later in UI via sourceComponentId.
  // Keep component ids in dependsOn for stable references from the proposal.

  return {
    id: planId,
    title: plan.plan_title || "Untitled product plan",
    description: buildDescription(plan, estimate),
    projectType: plan.project_type || "business_application",
    startDate,
    endDate,
    calendarWeeks,
    criticalPath,
    totalEffortPm: estimate?.total_effort_pm,
    totalCostUsd: estimate?.total_cost_usd,
    sourcePlan: plan,
    sourceEstimate: estimate,
    epics,
    features,
    stories,
    createdAt,
    updatedAt: createdAt,
  };
}

function buildDescription(
  plan: ProposalBundle["plan"],
  estimate: ProposalEstimate | null
): string {
  const parts = [
    `Generated from proposal-factory technical plan “${plan.plan_title}”.`,
  ];
  if (estimate?.calendar_weeks != null) {
    parts.push(`Critical path spans ${estimate.calendar_weeks} weeks.`);
  }
  if (estimate?.total_effort_pm != null) {
    parts.push(`Estimated effort ${estimate.total_effort_pm} person-months.`);
  }
  parts.push(
    `${plan.components.length} components mapped to epics; named size items became features and team stories.`
  );
  return parts.join(" ");
}
