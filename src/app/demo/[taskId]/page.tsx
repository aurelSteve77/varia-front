import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InvestigationFromUrl } from "@/components/investigation/InvestigationFromUrl";
import { InvestigationView } from "@/components/investigation/InvestigationView";
import { LevelBadge } from "@/components/site/LevelBadge";
import { formatMoney, formatPct, levelLabel, monthLabel } from "@/lib/format";
import { getScenario, listScenarios } from "@/lib/scenarios";

export function generateStaticParams() {
  return listScenarios().map((s) => ({ taskId: s.spec.task_id }));
}

export async function generateMetadata({ params }: PageProps<"/demo/[taskId]">): Promise<Metadata> {
  const { taskId } = await params;
  return { title: `Investigation ${taskId}` };
}

export default async function InvestigationPage({ params }: PageProps<"/demo/[taskId]">) {
  const { taskId } = await params;
  const scenario = getScenario(taskId);
  if (!scenario) notFound();
  const { spec, meta } = scenario;
  const delta = spec.actual_value - spec.budget_value;
  const all = listScenarios();
  const index = all.findIndex((s) => s.spec.task_id === taskId);
  const next = all[(index + 1) % all.length];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav className="flex items-center justify-between text-sm">
        <Link href="/demo" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
          ← All scenarios
        </Link>
        <Link href={`/demo/${next.spec.task_id}`} className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
          Next scenario →
        </Link>
      </nav>

      <header className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
            <span className="font-mono">{spec.task_id}</span>
            <span>·</span>
            <span>{meta.source_dataset === "olist" ? "Olist" : meta.source_dataset}</span>
            <span>·</span>
            <span>
              {meta.difficulty.n_tables} tables · {meta.difficulty.n_causes} cause
              {(meta.difficulty.n_distractors ?? 0) > 0 && ` · ${meta.difficulty.n_distractors} distractors`} · generator v
              {meta.generator_version}
            </span>
            <LevelBadge level={levelLabel(meta.difficulty)} />
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{spec.question}</h1>
        </div>
        <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-zinc-200 bg-zinc-200 text-sm dark:border-zinc-800 dark:bg-zinc-800">
          {[
            ["Budget", formatMoney(spec.budget_value, spec.currency), null],
            ["Actual", formatMoney(spec.actual_value, spec.currency), null],
            ["Variance", formatMoney(delta, spec.currency, { sign: true }), formatPct(delta / spec.budget_value)],
          ].map(([k, v, sub]) => (
            <div key={k} className="min-w-0 bg-white px-3 py-3 sm:px-4 dark:bg-zinc-950">
              <dt className="text-xs text-zinc-500">
                {k}
                <span className="hidden sm:inline"> · {monthLabel(spec.period.start)}</span>
              </dt>
              <dd className="mt-1 text-xs font-semibold tabular-nums sm:text-sm sm:whitespace-nowrap">
                {v}
                {sub && (
                  <span className={`block text-xs sm:ml-2 sm:inline ${delta >= 0 ? "text-blue-600 dark:text-blue-400" : "text-red-600 dark:text-red-400"}`}>
                    {sub}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <Suspense fallback={<InvestigationView scenario={scenario} />}>
        <InvestigationFromUrl scenario={scenario} />
      </Suspense>
    </main>
  );
}
