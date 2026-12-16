"use client";

import type { Attention } from "@/lib/episode";
import type { LineageNode, Scenario } from "@/lib/types";

interface Props {
  scenario: Scenario;
  attention: Attention;
  answer: string | null;
  gold: string | null;
}

/** How the KPI is computed. Data causes are bugs planted in one of these nodes. */
export function LineagePanel({ scenario, attention, answer, gold }: Props) {
  const nodes = orderLineage(scenario.graphs.lineage.nodes);
  return (
    <section className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
      <h2 className="text-sm font-semibold">Lineage</h2>
      <p className="mt-0.5 text-xs text-zinc-500">How the KPI is computed. Data bugs live here.</p>
      <ol className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-stretch">
        {nodes.map((n, i) => {
          const seen = attention.lineage.has(n.id) || attention.tables.has(n.id);
          const blamed = answer === n.id;
          const planted = gold === n.id;
          return (
            <li key={n.id} className="flex flex-1 items-center gap-2 sm:flex-col sm:items-stretch">
              <div
                title={n.sql ?? undefined}
                className={`relative flex-1 rounded-xl border p-3 ${
                  planted
                    ? "border-2 border-dashed border-emerald-500 dark:border-emerald-400"
                    : blamed
                      ? "border-indigo-400 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-500/5"
                      : "border-zinc-200 dark:border-zinc-800"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <code className="truncate font-mono text-xs font-semibold">{n.id}</code>
                  {seen && <span className="size-1.5 shrink-0 rounded-full bg-zinc-900 dark:bg-white" aria-label="inspected" />}
                </div>
                <p className="mt-1 text-[11px] leading-4 text-zinc-500">{n.description}</p>
                {(blamed || planted) && (
                  <p className="mt-2 flex gap-1">
                    {blamed && <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-medium text-white">blamed</span>}
                    {planted && <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-medium text-white">planted bug</span>}
                  </p>
                )}
              </div>
              {i < nodes.length - 1 && (
                <span aria-hidden className="hidden text-center text-zinc-300 sm:hidden dark:text-zinc-600">
                  ↓
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Topological order, sources first. */
function orderLineage(nodes: LineageNode[]): LineageNode[] {
  const done = new Set<string>();
  const out: LineageNode[] = [];
  let guard = 0;
  while (out.length < nodes.length && guard++ < nodes.length + 1) {
    for (const n of nodes) {
      if (done.has(n.id)) continue;
      if ((n.upstream ?? []).every((u) => done.has(u))) {
        done.add(n.id);
        out.push(n);
      }
    }
  }
  return out.length === nodes.length ? out : nodes;
}
