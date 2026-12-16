import fs from "node:fs";
import path from "node:path";
import type { Scenario } from "@/lib/types";

/**
 * Demo scenarios exported by scripts/export_demo.py from a varia-env bench. Every number is
 * real output of the Python stack. Every JSON file in src/data/scenarios is loaded at build
 * time (server side only), so a new export shows up without code changes. Later, scenarios
 * will come from a live harness API (NEXT_PUBLIC_VARIA_API_URL) running the trained agent.
 */
const DIR = path.join(process.cwd(), "src", "data", "scenarios");

/** Scenarios shown first, in this order; the others follow by task id. */
const FEATURED = [
  "olist-201806-000070",
  "olist-201808-000080",
  "olist-201806-000061",
  "olist-201807-000049",
  "olist-201807-000083",
  "olist-201807-000050",
  "olist-201808-000004",
  "olist-201807-000003",
  "olist-201805-000002",
  "olist-201808-000000",
  "olist-201805-000018",
];

/** Editorial notes for scenarios exported without a ``note`` field, written from their results. */
const NOTES: Record<string, string> = {
  "olist-201806-000070":
    "A price rise on sports & leisure, hidden behind two offsetting price moves. The heuristic blames the loudest cell; the drill-down sees that only the real cause moves the totals.",
  "olist-201808-000080":
    "A volume drop on furniture & decor under distractors. The heuristic picks a distractor cell; qwen3:0.6b invents a South/toys story.",
  "olist-201806-000061":
    "Nothing to find, but distractors light up cells. The heuristic raises a false alarm; qwen3:0.6b says none without having looked at the data.",
  "olist-201807-000049":
    "A data bug under distractors: one segment arrives in thousands. The heuristic reads it as a business drop; the analyst checks the pipeline first.",
  "olist-201807-000083":
    "A join duplicates order lines in the South. qwen3:0.6b never submits a valid answer, with or without thinking.",
  "olist-201807-000050":
    "A level 1 price change: the heuristic solves it, qwen3:0.6b gets lost in failing SQL.",
  "olist-201808-000004":
    "A price increase on one segment. Level 1: a price/volume decomposition finds it.",
  "olist-201807-000003": "A volume drop on one segment. Level 1: every scripted agent finds it.",
  "olist-201805-000002":
    "A data bug: a join duplicates order lines. The heuristic blames volume; base Qwen3.5-2B never gets budget and actuals into one query.",
  "olist-201808-000000":
    "Nothing to find: the variance is budget noise. Base Qwen3.5-2B raises a false alarm on raw_sales.",
  "olist-201805-000018": "A price cut on health & beauty in the Southeast.",
};

let cache: Scenario[] | null = null;

export function listScenarios(): Scenario[] {
  if (cache) return cache;
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json"));
  const scenarios = files.map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf-8")) as Scenario);
  const rank = (s: Scenario) => {
    const i = FEATURED.indexOf(s.spec.task_id);
    return i < 0 ? FEATURED.length : i;
  };
  cache = scenarios.sort((a, b) => rank(a) - rank(b) || a.spec.task_id.localeCompare(b.spec.task_id));
  return cache;
}

export function getScenario(taskId: string): Scenario | undefined {
  return listScenarios().find((s) => s.spec.task_id === taskId);
}

export function noteOf(s: Scenario): string {
  return s.note ?? NOTES[s.spec.task_id] ?? "";
}
