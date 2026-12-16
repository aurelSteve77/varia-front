// Types generated from varia-common's Pydantic models (npm run gen:types).
export type {
  AgentAnswer,
  Episode,
  RewardBreakdown,
  ToolCall,
  ToolName,
  Turn,
} from "./generated/Episode.schema";
export type {
  DriverNode,
  LineageNode,
  Table,
  TaskGraphs,
} from "./generated/TaskGraphs.schema";
export type {
  CauseType,
  EvidenceRef,
  GoldAnswer,
  GoldCause,
  TaskMeta,
  TaskSpec,
  Verdict,
} from "./generated/TaskRecord.schema";

import type { AgentAnswer, Episode, RewardBreakdown } from "./generated/Episode.schema";
import type { TaskGraphs } from "./generated/TaskGraphs.schema";
import type { GoldAnswer, TaskMeta, TaskSpec } from "./generated/TaskRecord.schema";

/** Budget vs actual for one segment, read from the task warehouse by scripts/export_demo.py. */
export interface SegmentRow {
  segment: Record<string, string>;
  budget_quantity: number;
  budget_amount: number;
  actual_quantity: number;
  actual_amount: number;
  price_effect: number;
  volume_effect: number;
}

export type ScenarioEpisode = Episode & {
  tool_budget: number;
  /** Display name when the model name is not enough, e.g. "qwen3:0.6b · thinking". */
  label?: string;
};

/** One demo scenario: a generated task, its hidden truth, and the episodes run on it. */
export interface Scenario {
  spec: TaskSpec & { currency: string };
  meta: TaskMeta;
  gold: GoldAnswer;
  graphs: TaskGraphs;
  segments: SegmentRow[];
  heuristic: { answer: AgentAnswer | null; reward: RewardBreakdown | null };
  episodes: ScenarioEpisode[];
  /** One-line editorial note, written from the exported results. */
  note?: string;
}
