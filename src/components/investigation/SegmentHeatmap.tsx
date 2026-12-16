"use client";

import { useMemo, useState } from "react";
import { gridDims, keyFor } from "@/lib/episode";
import { formatMoney, formatPct, prettyName, variance } from "@/lib/format";
import type { Scenario, SegmentRow } from "@/lib/types";

interface Props {
  scenario: Scenario;
  attention: Set<string>;
  answer: string | null;
  gold: string | null;
  focused: string | null;
  onFocus: (key: string | null) => void;
  onPin: (key: string) => void;
}

/** Budget vs actual per segment, on a diverging scale; markers show what the agent looked at. */
export function SegmentHeatmap({ scenario, attention, answer, gold, focused, onFocus, onPin }: Props) {
  const [view, setView] = useState<"grid" | "table">("grid");
  const { rowDim, colDim, rows, cols } = useMemo(() => gridDims(scenario), [scenario]);
  const byKey = useMemo(() => {
    const m = new Map<string, SegmentRow>();
    for (const r of scenario.segments) m.set(keyFor(scenario, r.segment), r);
    return m;
  }, [scenario]);
  const maxAbs = Math.max(...scenario.segments.map((r) => Math.abs(variance(r))), 1);
  const currency = scenario.spec.currency;
  // Roll-ups: offsetting moves light up cells but cancel out in these totals, which is how a
  // drill-down (totals first, then the cell where they cross) tells a cause from a distractor.
  const totals = useMemo(() => {
    const row = new Map<string, number>();
    const col = new Map<string, number>();
    let all = 0;
    for (const r of scenario.segments) {
      const v = variance(r);
      row.set(r.segment[rowDim], (row.get(r.segment[rowDim]) ?? 0) + v);
      col.set(r.segment[colDim], (col.get(r.segment[colDim]) ?? 0) + v);
      all += v;
    }
    return { row, col, all };
  }, [scenario, rowDim, colDim]);

  return (
    <section className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Variance by segment</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Actual − budget, {scenario.segments.length} segments ({prettyName(rowDim)} × {prettyName(colDim)})
          </p>
        </div>
        <div className="flex rounded-lg bg-zinc-100 p-0.5 text-xs dark:bg-zinc-800" role="group" aria-label="View">
          {(["grid", "table"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`rounded-md px-2 py-1 capitalize ${view === v ? "bg-white font-medium shadow-sm dark:bg-zinc-950" : "text-zinc-500"}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === "grid" ? (
        <div className="mt-4 overflow-x-auto" onMouseLeave={() => onFocus(null)}>
          <table className="w-full table-fixed border-separate border-spacing-0.5 text-[11px]">
            <colgroup>
              <col className="w-28 sm:w-36" />
              {cols.map((c) => (
                <col key={c} />
              ))}
              <col className="w-12 sm:w-14" />
            </colgroup>
            <thead>
              <tr>
                <th />
                {cols.map((c) => (
                  <th key={c} scope="col" className="px-0.5 pb-1 text-center font-medium text-zinc-500">
                    <span className="block truncate" title={c}>
                      {prettyName(c)}
                    </span>
                  </th>
                ))}
                <th scope="col" className="px-0.5 pb-1 text-center font-semibold text-zinc-700 dark:text-zinc-300" title={`Total per ${prettyName(rowDim)}`}>
                  Σ
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r}>
                  <th scope="row" className="truncate pr-2 text-right font-normal text-zinc-600 dark:text-zinc-400" title={r}>
                    {prettyName(r)}
                  </th>
                  {cols.map((c) => {
                    const key = keyFor(scenario, { [rowDim]: r, [colDim]: c });
                    const row = byKey.get(key);
                    if (!row) return <td key={c} className="h-7 rounded bg-zinc-50 dark:bg-zinc-900" />;
                    const v = variance(row);
                    const strength = Math.round(Math.sqrt(Math.abs(v) / maxAbs) * 100);
                    const isGold = gold === key;
                    const isAnswer = answer === key;
                    const seen = attention.has(key);
                    const isFocused = focused === key;
                    return (
                      <td key={c} className="p-0">
                        <button
                          type="button"
                          onMouseEnter={() => onFocus(key)}
                          onFocus={() => onFocus(key)}
                          onClick={() => onPin(key)}
                          aria-label={`${r}, ${c}: ${formatMoney(v, currency, { sign: true })}`}
                          title={`${prettyName(r)} · ${prettyName(c)}\n${formatMoney(v, currency, { sign: true })} (${formatPct(v / (row.budget_amount || 1))})`}
                          className={`relative flex h-7 w-full items-center justify-center rounded transition ${
                            isFocused ? "ring-2 ring-zinc-900 ring-offset-1 ring-offset-white dark:ring-white dark:ring-offset-zinc-950" : ""
                          }`}
                          style={{
                            background: `color-mix(in oklab, ${v >= 0 ? "var(--color-above)" : "var(--color-below)"} ${strength}%, var(--cell-mid))`,
                          }}
                        >
                          {isGold && (
                            <span className="absolute inset-0 rounded border-2 border-dashed border-emerald-500 dark:border-emerald-400" aria-hidden />
                          )}
                          {isAnswer && (
                            <span className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-white bg-indigo-600 dark:border-zinc-950 dark:bg-indigo-400" aria-hidden />
                          )}
                          {seen && !isAnswer && <span className="size-1.5 rounded-full bg-zinc-900 dark:bg-white" aria-hidden />}
                        </button>
                      </td>
                    );
                  })}
                  <TotalCell value={totals.row.get(r) ?? 0} maxAbs={maxAbs} currency={currency} label={`${prettyName(r)}, all ${prettyName(colDim)}`} />
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="pt-1 pr-2 text-right font-semibold text-zinc-700 dark:text-zinc-300" title={`Total per ${prettyName(colDim)}`}>
                  Σ
                </th>
                {cols.map((c) => (
                  <TotalCell key={c} value={totals.col.get(c) ?? 0} maxAbs={maxAbs} currency={currency} label={`${prettyName(c)}, all ${prettyName(rowDim)}`} />
                ))}
                <TotalCell value={totals.all} maxAbs={maxAbs} currency={currency} label="All segments" />
              </tr>
            </tfoot>
          </table>
          <p className="mt-2 text-[11px] leading-4 text-zinc-500">
            Σ: totals per {prettyName(rowDim).toLowerCase()} and per {prettyName(colDim).toLowerCase()}. Moves that offset
            each other light up cells but vanish in the totals: the cause shows in both.
          </p>
          <Legend maxAbs={maxAbs} currency={currency} />
        </div>
      ) : (
        <SegmentTable scenario={scenario} onFocus={onPin} focused={focused} />
      )}
    </section>
  );
}

function TotalCell({ value, maxAbs, currency, label }: { value: number; maxAbs: number; currency: string; label: string }) {
  const strength = Math.min(100, Math.round(Math.sqrt(Math.abs(value) / maxAbs) * 100));
  return (
    <td className="p-0 pt-1">
      <div
        title={`${label}\n${formatMoney(value, currency, { sign: true })}`}
        aria-label={`${label}: ${formatMoney(value, currency, { sign: true })}`}
        className="flex h-7 w-full items-center justify-center rounded border border-zinc-300 font-mono text-[10px] text-zinc-700 tabular-nums dark:border-zinc-600 dark:text-zinc-200"
        style={{
          background: `color-mix(in oklab, ${value >= 0 ? "var(--color-above)" : "var(--color-below)"} ${strength}%, var(--cell-mid))`,
        }}
      >
        {formatMoney(value, currency, { compact: true, sign: true, bare: true })}
      </div>
    </td>
  );
}

function Legend({ maxAbs, currency }: { maxAbs: number; currency: string }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-zinc-500">
      <div className="flex items-center gap-2">
        <span className="tabular-nums">{formatMoney(-maxAbs, currency, { compact: true })}</span>
        <span
          className="h-2 w-24 rounded-full"
          style={{ background: "linear-gradient(to right, var(--color-below), var(--cell-mid), var(--color-above))" }}
          aria-hidden
        />
        <span className="tabular-nums">{formatMoney(maxAbs, currency, { compact: true, sign: true })}</span>
      </div>
      <span className="flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-zinc-900 dark:bg-white" /> inspected
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400" /> blamed
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-3 rounded border-2 border-dashed border-emerald-500" /> planted cause
      </span>
    </div>
  );
}

function SegmentTable({ scenario, onFocus, focused }: { scenario: Scenario; onFocus: (k: string) => void; focused: string | null }) {
  const currency = scenario.spec.currency;
  const sorted = [...scenario.segments].sort((a, b) => Math.abs(variance(b)) - Math.abs(variance(a))).slice(0, 12);
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-xs">
        <thead className="text-left text-zinc-500">
          <tr>
            <th className="pb-2 font-medium">Segment</th>
            <th className="pb-2 text-right font-medium">Variance</th>
            <th className="pb-2 text-right font-medium">Price eff.</th>
            <th className="pb-2 text-right font-medium">Volume eff.</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {sorted.map((r) => {
            const key = keyFor(scenario, r.segment);
            return (
              <tr
                key={key}
                onClick={() => onFocus(key)}
                className={`cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900 ${focused === key ? "bg-zinc-50 dark:bg-zinc-900" : ""}`}
              >
                <td className="py-1.5 pr-2">{Object.values(r.segment).map(prettyName).join(" · ")}</td>
                <td className="py-1.5 text-right tabular-nums">{formatMoney(variance(r), currency, { sign: true })}</td>
                <td className="py-1.5 text-right text-zinc-500 tabular-nums">{formatMoney(r.price_effect, currency, { sign: true })}</td>
                <td className="py-1.5 text-right text-zinc-500 tabular-nums">{formatMoney(r.volume_effect, currency, { sign: true })}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-[11px] text-zinc-400">Top 12 segments by absolute variance.</p>
    </div>
  );
}
