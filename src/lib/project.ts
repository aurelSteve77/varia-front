/** Static project facts shown on the landing page (source: CLAUDE.md, SPEC, phase 0 report). */

export const GITHUB = "https://github.com/aurelSteve77";
export const SPEC_URL = `${GITHUB}/varia-common/blob/main/docs/SPEC.md`;
export const PHASE0_URL = `${GITHUB}/varia-eval/blob/main/docs/phase0.md`;

export const REPOS = [
  { name: "varia-common", role: "Shared models, cause taxonomy, reward, specification", status: "v0 done" },
  { name: "varia-ingest", role: "Public data: Olist, Online Retail II, ECB, calendars", status: "working" },
  { name: "varia-env", role: "Task generator: three graphs and planted causes", status: "v0 working" },
  { name: "varia-harness", role: "LangGraph agent, tools, MCP server, token proxy", status: "working" },
  { name: "varia-eval", role: "Benchmark runner, baselines, metrics, reports", status: "working" },
  { name: "varia-train", role: "SFT and GRPO with TRL on Hugging Face Jobs", status: "scaffold" },
  { name: "varia-linker", role: "Graph-aware schema linker", status: "scaffold" },
  { name: "varia-front", role: "This demo: watch the agent investigate", status: "in progress" },
] as const;

export const PHASES = [
  { id: 0, name: "Foundations", when: "Dec → Jan 10", goal: "Real data, generator v0, end-to-end agent, first numbers", status: "done" },
  { id: 1, name: "Data & generator v1", when: "Jan 11 → Feb 14", goal: "Harder causes, distractors, varia-bench v0.1 on the Hub", status: "next" },
  { id: 2, name: "SFT", when: "Feb 15 → Mar 7", goal: "Scripted-expert, self-distilled and frontier trajectories", status: "planned" },
  { id: 3, name: "RL", when: "Mar 8 → Apr 11", goal: "GRPO with a LoRA inside the LangGraph harness", status: "planned" },
  { id: 4, name: "Schema linker", when: "Apr 12 → May 23", goal: "Graph-aware linker vs text-only encoder", status: "planned" },
  { id: 5, name: "Final agent", when: "May 24 → Jul 4", goal: "Qwen3.5-4B with the linker, full ablations", status: "planned" },
  { id: 6, name: "Paper", when: "Jul → Aug", goal: "Workshop paper", status: "planned" },
  { id: 7, name: "Product", when: "Sep → Oct", goal: "Public demo Space, PyPI packages", status: "planned" },
] as const;

/** Cause taxonomy (varia_common.taxonomy.CauseType); `live` = implemented in generator v0. */
export const TAXONOMY = [
  {
    family: "business",
    title: "Business causes",
    blurb: "Something really happened in the market.",
    causes: [
      { label: "Price", live: true },
      { label: "Volume", live: true },
      { label: "Mix", live: false },
      { label: "Segment churn", live: false },
      { label: "FX", live: false },
      { label: "Shifted seasonality", live: false },
      { label: "Cannibalization", live: false },
    ],
  },
  {
    family: "data",
    title: "Data causes",
    blurb: "The numbers are wrong: a bug in the pipeline.",
    causes: [
      { label: "Duplicating join", live: true },
      { label: "Unit change", live: true },
      { label: "Double FX conversion", live: false },
      { label: "Missing filter", live: false },
      { label: "Late-arriving data", live: false },
    ],
  },
  {
    family: "none",
    title: "Controls",
    blurb: "Nothing to explain: the gap is budget noise.",
    causes: [{ label: "No anomaly", live: true }],
  },
] as const;

/** Heuristic baseline cause accuracy by gold cause, phase 0 (varia-eval/docs/phase0.md). */
export const HEURISTIC_RESULTS = [
  { cause: "Price", olist: { n: 13, acc: 1 }, retail: { n: 16, acc: 1 } },
  { cause: "Volume", olist: { n: 18, acc: 1 }, retail: { n: 13, acc: 1 } },
  { cause: "Control", olist: { n: 12, acc: 1 }, retail: { n: 4, acc: 1 } },
  { cause: "Duplicating join", olist: { n: 9, acc: 0 }, retail: { n: 3, acc: 0 } },
  { cause: "Unit change", olist: { n: 8, acc: 0 }, retail: { n: 4, acc: 0 } },
] as const;

export const REWARD_TERMS = [
  { key: "cause", symbol: "C", weight: 0.5, label: "Cause", help: "Verdict, driver or lineage node, and segment all correct" },
  { key: "impact", symbol: "I", weight: 0.2, label: "Impact", help: "Within 5% → 1, linear to 0 at 20%" },
  { key: "evidence", symbol: "E", weight: 0.2, label: "Evidence", help: "Recall of the gold evidence path in what the agent inspected (counts only if C)" },
  { key: "efficiency", symbol: "T", weight: 0.1, label: "Efficiency", help: "1 − tool calls / budget (counts only if C)" },
  { key: "format_error", symbol: "F", weight: -0.2, label: "Format", help: "No or invalid answer, or tool budget exceeded" },
] as const;
