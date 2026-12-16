"use client";

import { keyFor } from "@/lib/episode";
import { formatMoney, formatNumber, formatPct, prettyName, variance } from "@/lib/format";
import type { Scenario } from "@/lib/types";

type Target = { segment: string | null; node: string | null; verdict: string } | null;

interface Props {
  scenario: Scenario;
  segment: string | null;
  drivers: Set<string>;
  answer: Target;
  gold: Target;
}

/** The driver sub-tree of one segment: revenue = volume × price, with budget vs actual. */
export function SegmentDetail({ scenario, segment, drivers, answer, gold }: Props) {
  const row = segment ? scenario.segments.find((r) => keyFor(scenario, r.segment) === segment) : undefined;
  const currency = scenario.spec.currency;

  if (!row || !segment) {
    return (
      <section className="rounded-2xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500 dark:border-zinc-700">
        Hover or click a segment to see its price and volume drivers.
      </section>
    );
  }

  const v = variance(row);
  const pb = row.budget_quantity ? row.budget_amount / row.budget_quantity : 0;
  const pa = row.actual_quantity ? row.actual_amount / row.actual_quantity : 0;
  const scale = Math.max(Math.abs(row.price_effect), Math.abs(row.volume_effect), 1);
  const leaves = [
    {
      node: "volume",
      label: "Volume",
      budget: formatNumber(row.budget_quantity, 1),
      actual: formatNumber(row.actual_quantity, 0),
      change: row.budget_quantity ? row.actual_quantity / row.budget_quantity - 1 : 0,
      effect: row.volume_effect,
      unit: "units",
    },
    {
      node: "price",
      label: "Price",
      budget: formatMoney(pb, currency),
      actual: formatMoney(pa, currency),
      change: pb ? pa / pb - 1 : 0,
      effect: row.price_effect,
      unit: "avg / unit",
    },
  ];

  return (
    <section className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold">{segment.split("/").map(prettyName).join(" · ")}</h2>
        <p className={`text-sm font-semibold tabular-nums ${v >= 0 ? "text-blue-600 dark:text-blue-400" : "text-red-600 dark:text-red-400"}`}>
          {formatMoney(v, currency, { sign: true })}
        </p>
      </div>
      <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
        revenue/{segment} = volume × price · budget {formatMoney(row.budget_amount, currency)} → actual{" "}
        {formatMoney(row.actual_amount, currency)}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {leaves.map((leaf) => {
          const id = `${leaf.node}/${segment}`;
          const seen = drivers.has(id);
          const blamed = answer?.verdict === "business" && answer.node === leaf.node && answer.segment === segment;
          const planted = gold?.verdict === "business" && gold.node === leaf.node && gold.segment === segment;
          return (
            <div
              key={leaf.node}
              className={`relative rounded-xl border p-3 ${
                planted
                  ? "border-2 border-dashed border-emerald-500 dark:border-emerald-400"
                  : blamed
                    ? "border-indigo-400 dark:border-indigo-500"
                    : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">{leaf.label}</span>
                <span className="flex gap-1">
                  {seen && <Tag className="bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">inspected</Tag>}
                  {blamed && <Tag className="bg-indigo-600 text-white dark:bg-indigo-500">blamed</Tag>}
                  {planted && <Tag className="bg-emerald-600 text-white">planted</Tag>}
                </span>
              </div>
              <p className="mt-2 text-xs text-zinc-500 tabular-nums">
                {leaf.budget} → <span className="font-medium text-zinc-900 dark:text-zinc-100">{leaf.actual}</span>
                <span className="ml-1">({formatPct(leaf.change)})</span>
              </p>
              <p className="text-[11px] text-zinc-400">{leaf.unit}</p>
              <div className="mt-3">
                <div className="relative h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <span className="absolute top-0 left-1/2 h-1.5 w-px bg-zinc-400" aria-hidden />
                  <span
                    className={`absolute top-0 h-1.5 rounded-full ${leaf.effect >= 0 ? "left-1/2 bg-above" : "right-1/2 bg-below"}`}
                    style={{ width: `${(Math.abs(leaf.effect) / scale) * 50}%` }}
                    aria-hidden
                  />
                </div>
                <p className="mt-1.5 text-xs tabular-nums">
                  effect <span className="font-semibold">{formatMoney(leaf.effect, currency, { sign: true })}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Tag({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${className}`}>{children}</span>;
}
