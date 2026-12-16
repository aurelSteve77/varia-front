import type { Metadata } from "next";
import Link from "next/link";
import { causeLabel, episodeLabel, formatPct, levelLabel, monthLabel, segmentLabel, verdictClasses } from "@/lib/format";
import { LevelBadge } from "@/components/site/LevelBadge";
import { listScenarios, noteOf } from "@/lib/scenarios";

export const metadata: Metadata = { title: "Demo" };

export default function DemoIndex() {
  const scenarios = listScenarios();
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Demo</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Pick a variance to investigate</h1>
      <p className="mt-4 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
        {scenarios.length} real tasks generated on Olist, May to August 2018. Level 1 tasks plant one cause;
        level 2 adds distractors, moves between segments that offset each other and only a drill-down from
        the totals sees through. Replay how each agent investigated, step by step, and compare its answer
        with the planted cause.
      </p>
      <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {scenarios.map((s) => {
          const cause = s.gold.causes[0];
          const delta = (s.spec.actual_value - s.spec.budget_value) / s.spec.budget_value;
          const runs = [
            ...s.episodes.map((e) => ({ name: episodeLabel(e), reward: e.reward?.total ?? null })),
            { name: "Heuristic", reward: s.heuristic.reward?.total ?? null },
          ];
          return (
            <li key={s.spec.task_id}>
              <Link
                href={`/demo/${s.spec.task_id}`}
                className="group flex h-full flex-col rounded-2xl border border-zinc-200 p-5 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/5 dark:border-zinc-800 dark:hover:border-indigo-500/50"
              >
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span className="flex items-center gap-2">
                    {monthLabel(s.spec.period.start)}
                    <LevelBadge level={levelLabel(s.meta.difficulty)} />
                  </span>
                  <span
                    className={`font-semibold tabular-nums ${delta >= 0 ? "text-blue-600 dark:text-blue-400" : "text-red-600 dark:text-red-400"}`}
                  >
                    {formatPct(delta)} vs budget
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${verdictClasses(s.gold.verdict)}`}>
                    {s.gold.verdict}
                  </span>
                  <span className="font-semibold">{causeLabel(cause.cause_type)}</span>
                </div>
                <p className="mt-1 text-sm text-zinc-500">{cause.segment && Object.keys(cause.segment).length ? segmentLabel(cause.segment) : "—"}</p>
                <p className="mt-4 mb-5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{noteOf(s)}</p>
                <dl className="mt-auto space-y-1.5 border-t border-zinc-100 pt-4 text-xs dark:border-zinc-800">
                  {runs.map((r) => (
                    <div key={r.name} className="flex items-center justify-between gap-2">
                      <dt className="text-zinc-500">{r.name}</dt>
                      <dd>
                        <RewardChip value={r.reward} />
                      </dd>
                    </div>
                  ))}
                </dl>
                <span className="mt-4 text-sm font-medium text-indigo-600 group-hover:underline dark:text-indigo-400">
                  Investigate →
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

function RewardChip({ value }: { value: number | null }) {
  if (value == null) return <span className="text-zinc-400">—</span>;
  const tone =
    value >= 0.8
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
      : value > 0
        ? "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"
        : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300";
  return <span className={`rounded px-1.5 py-0.5 font-mono font-medium tabular-nums ${tone}`}>R {value.toFixed(2)}</span>;
}
