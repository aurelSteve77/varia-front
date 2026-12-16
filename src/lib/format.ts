import type { CauseType, SegmentRow, Verdict } from "@/lib/types";

export function formatMoney(
  value: number,
  currency: string,
  { compact = false, sign = false, bare = false }: { compact?: boolean; sign?: boolean; bare?: boolean } = {},
): string {
  // ``bare`` drops the currency symbol, for tight cells where the currency is stated nearby.
  return new Intl.NumberFormat("en-GB", {
    style: bare ? "decimal" : "currency",
    ...(bare ? {} : { currency }),
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
    signDisplay: sign ? "exceptZero" : "auto",
  }).format(value);
}

export function formatPct(value: number, digits = 1): string {
  return new Intl.NumberFormat("en-GB", {
    style: "percent",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    signDisplay: "exceptZero",
  }).format(value);
}

export function formatNumber(value: number, digits = 0): string {
  return new Intl.NumberFormat("en-GB", { maximumFractionDigits: digits }).format(value);
}

export function monthLabel(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

const CAUSE_LABELS: Record<string, string> = {
  "business.price": "Price effect",
  "business.volume": "Volume effect",
  "business.mix": "Mix effect",
  "business.segment_churn": "Segment churn",
  "business.fx": "FX effect",
  "business.shifted_seasonality": "Shifted seasonality",
  "business.cannibalization": "Cannibalization",
  "data.duplicating_join": "Duplicating join",
  "data.double_fx_conversion": "Double FX conversion",
  "data.missing_filter": "Missing filter",
  "data.late_arriving_data": "Late-arriving data",
  "data.unit_change": "Unit change",
  "none.no_anomaly": "No anomaly",
};

export function causeLabel(cause: CauseType | string): string {
  return CAUSE_LABELS[cause] ?? cause;
}

export function verdictOf(cause: CauseType | string): Verdict {
  return cause.split(".")[0] as Verdict;
}

/** Tailwind classes for a verdict family badge. */
export function verdictClasses(verdict: Verdict | string): string {
  switch (verdict) {
    case "business":
      return "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/30";
    case "data":
      return "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30";
    default:
      return "bg-zinc-100 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-300 dark:ring-zinc-400/30";
  }
}

export function segmentKey(segment: Record<string, string> | undefined | null): string {
  return Object.values(segment ?? {}).join("/");
}

export function segmentLabel(segment: Record<string, string> | undefined | null): string {
  const values = Object.values(segment ?? {});
  return values.length ? values.map(prettyName).join(" · ") : "all segments";
}

export function prettyName(raw: string): string {
  return raw.replaceAll("_", " ");
}

/** Curriculum level of a task, from its difficulty knobs (varia-env CURRICULUM presets). */
export function levelLabel(d: { n_tables?: number; n_distractors?: number; n_causes?: number }): string {
  const distractors = d.n_distractors ?? 0;
  if (distractors === 0 && (d.n_causes ?? 1) <= 1) return "Level 1";
  if ((d.n_causes ?? 1) <= 1) return "Level 2";
  return "Level 3";
}

export function episodeLabel(e: { model: string; label?: string }): string {
  return e.label ?? modelLabel(e.model);
}

export function modelLabel(model: string): string {
  if (model === "scripted-expert") return "Scripted expert";
  if (model === "scripted-analyst") return "Drill-down analyst";
  if (model === "heuristic") return "Heuristic baseline";
  const short = model.split("/").pop() ?? model;
  return `${short} (base)`;
}

export function variance(row: SegmentRow): number {
  return row.actual_amount - row.budget_amount;
}
