"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { attentionOf, callCount, goldTarget, stepsOf, targetOf } from "@/lib/episode";
import { episodeLabel } from "@/lib/format";
import type { Scenario } from "@/lib/types";
import { AnswerComparison } from "./AnswerComparison";
import { EpisodePlayer } from "./EpisodePlayer";
import { LineagePanel } from "./LineagePanel";
import { SegmentDetail } from "./SegmentDetail";
import { SegmentHeatmap } from "./SegmentHeatmap";

const STEP_MS = 1600;

/** Interactive replay of one scenario: pick an agent, step through its tool calls, compare. */
export function InvestigationView({
  scenario,
  initialAgent,
  initialStep,
}: {
  scenario: Scenario;
  /** ``expert``, ``qwen`` (any model name fragment) or ``heuristic``. */
  initialAgent?: string | null;
  /** ``end`` to open with every step shown. */
  initialStep?: string | null;
}) {
  const agents = useMemo(
    () => [
      ...scenario.episodes.map((e) => ({ id: e.episode_id, label: episodeLabel(e), episode: e })),
      { id: "heuristic", label: "Heuristic baseline", episode: null },
    ],
    [scenario],
  );
  const [agentId, setAgentId] = useState(() => matchAgent(agents, initialAgent) ?? agents[0].id);
  const agent = agents.find((a) => a.id === agentId) ?? agents[0];
  const steps = useMemo(() => stepsOf(agent.episode), [agent]);
  const last = steps.length - 1;

  const [step, setStep] = useState(() => (initialStep === "end" ? Math.max(steps.length - 1, 0) : 0));
  const [playing, setPlaying] = useState(false);
  const [manualReveal, setManualReveal] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);

  const atEnd = step >= last;
  const finished = agent.episode === null || atEnd;
  const revealed = manualReveal || finished;

  const selectAgent = (id: string) => {
    setAgentId(id);
    setStep(0);
    setPlaying(false);
    setManualReveal(false);
  };

  useEffect(() => {
    if (!playing || step >= last) return;
    const timer = setTimeout(() => {
      const next = Math.min(step + 1, last);
      setStep(next);
      if (next >= last) setPlaying(false);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, step, last]);

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "BUTTON"].includes(e.target.tagName)) return;
      if (e.key === "ArrowRight") setStep((s) => Math.min(s + 1, last));
      else if (e.key === "ArrowLeft") setStep((s) => Math.max(s - 1, 0));
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      } else return;
    },
    [last],
  );
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  const attention = useMemo(() => attentionOf(steps, step), [steps, step]);
  const submittedAt = steps.findIndex((s) => s.call?.name === "submit");
  const answer = agent.episode ? agent.episode.answer : scenario.heuristic.answer;
  const showAnswer = agent.episode === null || (submittedAt >= 0 && step >= submittedAt) || atEnd;
  const answerTarget = showAnswer ? targetOf(answer) : null;
  const gold = goldTarget(scenario);
  const reward = agent.episode ? agent.episode.reward : scenario.heuristic.reward;

  const focused = hover ?? pinned ?? answerTarget?.segment ?? (revealed ? gold.segment : null);

  return (
    <div className="mt-8">
      <div role="tablist" aria-label="Agent" className="flex flex-wrap gap-2 border-b border-zinc-200 dark:border-zinc-800">
        {agents.map((a) => {
          const active = a.id === agent.id;
          return (
            <button
              key={a.id}
              role="tab"
              aria-selected={active}
              onClick={() => selectAgent(a.id)}
              className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "border-indigo-600 text-zinc-900 dark:border-indigo-400 dark:text-zinc-100"
                  : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-800 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
              }`}
            >
              {a.label}
              {a.episode && (
                <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-normal text-zinc-500 tabular-nums dark:bg-zinc-800">
                  {callCount(stepsOf(a.episode))} calls
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section aria-label="Investigation" className="min-w-0">
          {agent.episode ? (
            <EpisodePlayer
              episode={agent.episode}
              steps={steps}
              step={step}
              playing={playing}
              currency={scenario.spec.currency}
              onStep={(s) => {
                setPlaying(false);
                setStep(s);
              }}
              onTogglePlay={() => {
                if (atEnd) setStep(0);
                setPlaying((p) => !p);
              }}
            />
          ) : (
            <HeuristicExplainer />
          )}
        </section>

        <aside className="min-w-0 space-y-6 lg:sticky lg:top-20 lg:self-start">
          <SegmentHeatmap
            scenario={scenario}
            attention={attention.segments}
            answer={answerTarget?.verdict === "business" ? answerTarget.segment : null}
            gold={revealed && gold.verdict === "business" ? gold.segment : null}
            focused={focused}
            onFocus={setHover}
            onPin={setPinned}
          />
          <SegmentDetail
            scenario={scenario}
            segment={focused}
            drivers={attention.drivers}
            answer={answerTarget}
            gold={revealed ? gold : null}
          />
          <LineagePanel
            scenario={scenario}
            attention={attention}
            answer={answerTarget?.verdict === "data" ? answerTarget.node : null}
            gold={revealed && gold.verdict === "data" ? gold.node : null}
          />
        </aside>
      </div>

      <AnswerComparison
        scenario={scenario}
        answer={showAnswer ? answer : undefined}
        formatError={agent.episode?.format_error ?? null}
        reward={reward ?? null}
        revealed={revealed}
        onReveal={() => setManualReveal(true)}
        agentLabel={agent.label}
      />
    </div>
  );
}

function matchAgent(agents: { id: string; label: string }[], wanted: string | null | undefined): string | undefined {
  if (!wanted) return undefined;
  const w = wanted.toLowerCase();
  if (w === "heuristic") return "heuristic";
  if (w === "expert") return agents.find((a) => a.label.toLowerCase().includes("expert"))?.id;
  return agents.find((a) => a.label.toLowerCase().includes(w))?.id;
}

function HeuristicExplainer() {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-300 p-6 dark:border-zinc-700">
      <h2 className="font-semibold">No tool calls: a deterministic decomposition</h2>
      <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        The baseline reads budget and actuals for every segment in two queries, splits each gap
        into a price effect, (P<sub>actual</sub> − P<sub>budget</sub>) × Q<sub>actual</sub>, and a volume
        effect, (Q<sub>actual</sub> − Q<sub>budget</sub>) × P<sub>budget</sub>, then names the largest one
        if it exceeds 1% of the budget. Otherwise it answers <code className="font-mono">none</code>.
      </p>
      <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        It is strong on level-1 business tasks and blind by construction to data causes: a
        duplicated join looks like extra volume. The heatmap on the right shows exactly what it
        sees.
      </p>
    </div>
  );
}
