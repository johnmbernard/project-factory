export type ArtifactStatus =
  | "backlog"
  | "ready"
  | "in_progress"
  | "review"
  | "done";

export type Priority = "P1" | "P2" | "P3";

export type FeatureKind =
  | "feature"
  | "interface"
  | "data_store"
  | "data_flow"
  | "external_system";

export type StoryKind = "implement" | "verify" | "integrate" | "custom";

export interface NamedItem {
  title: string;
  description: string;
}

export interface ProposalComponent {
  id: string;
  name: string;
  satisfies?: string[];
  type?: string;
  approach?: string;
  features?: NamedItem[];
  interfaces?: NamedItem[];
  data_stores?: NamedItem[];
  data_flows?: NamedItem[];
  external_systems?: NamedItem[];
  crashable?: boolean;
  depends_on?: string[];
  notes?: string;
}

export interface ProposalPlan {
  plan_title: string;
  source_chunk?: string[];
  project_type?: string;
  staffing_assumption?: number;
  components: ProposalComponent[];
  obligations?: Record<string, unknown>;
  resources?: unknown[];
  log?: string[];
}

export interface ProposalEstimate {
  weighted_size?: number;
  total_effort_pm?: number;
  calendar_weeks?: number;
  critical_path?: string[];
  windows?: Record<string, [number, number]>;
  components?: Record<string, { effort_pm?: number; calendar_weeks?: number }>;
  roles?: Record<string, number>;
  labor_cost_usd?: number;
  total_cost_usd?: number;
  resource_cost_usd?: number;
  contingency_extra_effort_pm?: number;
}

export interface ProposalBundle {
  plan: ProposalPlan;
  estimate?: ProposalEstimate | null;
  chunk?: unknown;
  startDate?: string;
}

export interface Epic {
  id: string;
  planId: string;
  sourceComponentId?: string;
  title: string;
  description: string;
  status: ArtifactStatus;
  startWeek: number;
  endWeek: number;
  startDate: string;
  endDate: string;
  dependsOn: string[];
  order: number;
  effortPm?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Feature {
  id: string;
  planId: string;
  epicId: string;
  title: string;
  description: string;
  kind: FeatureKind;
  status: ArtifactStatus;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Story {
  id: string;
  planId: string;
  epicId: string;
  featureId: string;
  title: string;
  description: string;
  kind: StoryKind;
  status: ArtifactStatus;
  priority: Priority;
  points: number;
  team: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductPlan {
  id: string;
  title: string;
  description: string;
  projectType: string;
  startDate: string;
  endDate: string;
  calendarWeeks: number;
  criticalPath: string[];
  totalEffortPm?: number;
  totalCostUsd?: number;
  sourcePlan: ProposalPlan;
  sourceEstimate: ProposalEstimate | null;
  epics: Epic[];
  features: Feature[];
  stories: Story[];
  createdAt: string;
  updatedAt: string;
}

export type ArtifactType = "epic" | "feature" | "story";

export interface PlanSummary {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  calendarWeeks: number;
  epicCount: number;
  featureCount: number;
  storyCount: number;
  doneStories: number;
  updatedAt: string;
}
