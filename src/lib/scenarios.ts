import controlAug from "@/data/scenarios/olist-201808-000000.json";
import dupJoinMay from "@/data/scenarios/olist-201805-000002.json";
import priceMay from "@/data/scenarios/olist-201805-000018.json";
import volumeJul from "@/data/scenarios/olist-201807-000003.json";
import priceAug from "@/data/scenarios/olist-201808-000004.json";
import type { Scenario } from "@/lib/types";

/**
 * Demo scenarios exported by scripts/export_demo.py from a varia-env bench (Olist, generator
 * v0). Every number is real output of the Python stack. Later, scenarios will come from a live
 * harness API (NEXT_PUBLIC_VARIA_API_URL) running the trained agent.
 */
const SCENARIOS = [priceAug, volumeJul, dupJoinMay, controlAug, priceMay] as unknown as Scenario[];

/** One-line editorial note per scenario, written from the exported results. */
export const SCENARIO_NOTES: Record<string, string> = {
  "olist-201808-000004":
    "A price increase on one segment. Level 1: a price/volume decomposition finds it.",
  "olist-201807-000003":
    "A volume drop on one segment. The heuristic names it but misses the impact by more than 20%.",
  "olist-201805-000002":
    "A data bug: a join duplicates order lines. The heuristic blames volume; base Qwen never gets budget and actuals into one query.",
  "olist-201808-000000":
    "Nothing to find: the variance is budget noise. Base Qwen raises a false alarm on raw_sales.",
  "olist-201805-000018": "A price cut on health & beauty in the Southeast.",
};

export function listScenarios(): Scenario[] {
  return SCENARIOS;
}

export function getScenario(taskId: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.spec.task_id === taskId);
}
