"use client";

import { causeLabel, formatMoney, segmentKey, segmentLabel } from "@/lib/format";
import { REWARD_TERMS } from "@/lib/project";
import type { AgentAnswer, RewardBreakdown, Scenario } from "@/lib/types";

interface Props {
  scenario: Scenario;
  /** ``undefined`` while the agent has not submitted yet (in the replay). */
  answer: AgentAnswer | null | undefined;
  formatError: string | null;
  reward: RewardBreakdown | null;
  revealed: boolean;
  onReveal: () => void;
  agentLabel: string;
}

export function AnswerComparison({ scenario, answer, formatError, reward, revealed, onReveal, agentLabel }: Props) {
  const { gold, spec } = scenario;
  const main = gold.causes[0];
  const goldNode = main.driver_node ? main.driver_node.split("/")[0] : null;
  const currency = spec.currency;
  const pending = answer === undefined;

  const checks = answer
    ? {
        verdict: answer.verdict === gold.verdict,
        node: (answer.cause?.node ?? null) === goldNode,
        segment: gold.verdict === "none" ? answer.cause == null : segmentKey(answer.cause?.segment) === segmentKey(main.segment),
        impact:
          gold.verdict === "none"
            ? answer.impact_eur == null || answer.impact_eur === 0
            : answer.impact_eur != null && Math.abs(answer.impact_eur - main.impact) <= 0.05 * Math.abs(main.impact),
      }
    : null;

  const rows: { label: string; key: keyof NonNullable<typeof checks>; agent: React.ReactNode; truth: React.ReactNode }[] = [
    { label: "Verdict", key: "verdict", agent: answer?.verdict, truth: gold.verdict },
    {
      label: "Cause node",
      key: "node",
      agent: answer?.cause?.node ? <code className="font-mono">{answer.cause.node}</code> : "—",
      truth: goldNode ? (
        <span>
          <code className="font-mono">{goldNode}</code> <span className="text-zinc-500">({causeLabel(main.cause_type)})</span>
        </span>
      ) : (
        "—"
      ),
    },
    {
      label: "Segment",
      key: "segment",
      agent: answer?.cause?.segment && Object.keys(answer.cause.segment).length ? segmentLabel(answer.cause.segment) : "—",
      truth: main.segment && Object.keys(main.segment).length ? segmentLabel(main.segment) : "—",
    },
    {
      label: "Impact",
      key: "impact",
      agent: answer?.impact_eur != null ? formatMoney(answer.impact_eur, currency, { sign: true }) : "—",
      truth: gold.verdict === "none" ? "—" : formatMoney(main.impact, currency, { sign: true }),
    },
  ];

  return (
    <section className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
          <h2 className="font-semibold">Answer vs planted cause</h2>
          {!revealed && (
            <button
              type="button"
              onClick={onReveal}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              Reveal ground truth
            </button>
          )}
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-zinc-500">
              <th className="w-28 px-5 pt-3 pb-2 font-medium" />
              <th className="px-2 pt-3 pb-2 font-medium">{agentLabel}</th>
              <th className="px-5 pt-3 pb-2 font-medium">Ground truth</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row" className="px-5 py-2.5 text-left text-xs font-medium text-zinc-500">
                  {r.label}
                </th>
                <td className="px-2 py-2.5">
                  {pending ? (
                    <span className="text-zinc-400">investigating…</span>
                  ) : answer === null ? (
                    <span className="text-zinc-400">—</span>
                  ) : (
                    <span className="flex items-center gap-2">
                      {revealed && checks && <Check ok={checks[r.key]} />}
                      {r.agent}
                    </span>
                  )}
                </td>
                <td className="px-5 py-2.5">
                  {revealed ? r.truth : <span className="inline-block h-3 w-24 rounded bg-zinc-200 align-middle dark:bg-zinc-800" aria-label="hidden" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!pending && answer === null && (
          <p className="mx-5 mb-4 rounded-lg bg-red-50 px-3 py-2 font-mono text-xs whitespace-pre-wrap text-red-800 dark:bg-red-500/10 dark:text-red-200">
            No valid answer.{formatError ? ` ${formatError.split("\n").slice(0, 2).join(" ")}` : ""}
          </p>
        )}
        {answer?.explanation && (
          <p className="border-t border-zinc-100 px-5 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
            <span className="mr-1.5 text-xs font-medium text-zinc-400">explanation</span>
            {answer.explanation}
          </p>
        )}
      </div>

      <RewardPanel reward={reward} visible={revealed && !pending} />
    </section>
  );
}

function Check({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="flex size-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300" aria-label="correct">
      <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="m2.5 6 2.5 2.5 4.5-5" />
      </svg>
    </span>
  ) : (
    <span className="flex size-4 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300" aria-label="wrong">
      <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="m3 3 6 6M9 3 3 9" />
      </svg>
    </span>
  );
}

function RewardPanel({ reward, visible }: { reward: RewardBreakdown | null; visible: boolean }) {
  if (!reward || !visible) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
        <p className="font-medium text-zinc-700 dark:text-zinc-300">Reward</p>
        <p className="mt-1">Scored against the hidden truth once the episode ends.</p>
      </div>
    );
  }
  const c = reward.cause;
  const contributions: Record<string, number> = {
    cause: 0.5 * c,
    impact: 0.2 * reward.impact,
    evidence: 0.2 * c * reward.evidence,
    efficiency: 0.1 * c * reward.efficiency,
    format_error: -0.2 * reward.format_error,
  };
  const tone = reward.total >= 0.8 ? "text-emerald-600 dark:text-emerald-400" : reward.total > 0 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400";
  return (
    <div className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">Reward</h2>
        <p className={`text-3xl font-semibold tabular-nums ${tone}`}>{reward.total.toFixed(2)}</p>
      </div>
      <p className="mt-1 font-mono text-[11px] text-zinc-500">R = 0.5·C + 0.2·I + C·(0.2·E + 0.1·T) − 0.2·F</p>
      <ul className="mt-5 space-y-3">
        {REWARD_TERMS.map((t) => {
          const raw = reward[t.key as keyof RewardBreakdown];
          const contrib = contributions[t.key];
          const max = Math.abs(t.weight);
          const negative = contrib < 0;
          return (
            <li key={t.key} title={t.help}>
              <div className="flex items-baseline justify-between text-xs">
                <span>
                  <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">{t.symbol}</span> {t.label}
                  <span className="ml-2 text-zinc-400 tabular-nums">= {raw.toFixed(2)}</span>
                </span>
                <span className={`font-mono tabular-nums ${negative ? "text-red-600 dark:text-red-400" : "text-zinc-600 dark:text-zinc-400"}`}>
                  {contrib >= 0 ? "+" : "−"}
                  {Math.abs(contrib).toFixed(2)} <span className="text-zinc-400">/ {max.toFixed(1)}</span>
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className={`h-1.5 rounded-full ${negative ? "bg-red-500" : "bg-indigo-600 dark:bg-indigo-400"}`}
                  style={{ width: `${(Math.abs(contrib) / max) * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
