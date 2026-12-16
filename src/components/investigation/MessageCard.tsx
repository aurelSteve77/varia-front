"use client";

import type { Step } from "@/lib/episode";
import { Reasoning } from "./ToolCallCard";

interface Props {
  step: Step;
  index: number;
  current: boolean;
  onSelect: () => void;
}

/**
 * A reply with no tool call. The agent loop stops there, so a plain-text answer is not
 * recorded: when the episode goes on, the harness asked the agent to call ``submit``.
 */
export function MessageCard({ step, index, current, onSelect }: Props) {
  const empty = !step.thought && !step.reasoning;
  return (
    <div className="space-y-2">
      <article
        className={`rounded-xl border border-dashed transition ${
          current
            ? "border-indigo-300 ring-1 ring-indigo-300 dark:border-indigo-500/50 dark:ring-indigo-500/30"
            : "border-zinc-300 dark:border-zinc-700"
        }`}
      >
        {step.reasoning && <Reasoning text={step.reasoning} />}
        <button type="button" onClick={onSelect} className="flex w-full items-start gap-3 px-4 py-3 text-left">
          <span className="w-5 shrink-0 text-right font-mono text-xs text-zinc-400 tabular-nums">{index + 1}</span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2">
              <span className="rounded-md bg-zinc-100 px-2 py-1 font-mono text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                reply
              </span>
              <span className="text-[11px] text-zinc-500">no tool call · not recorded as an answer</span>
            </span>
            <span className="mt-2 block text-sm leading-6 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
              {empty ? <em className="text-zinc-400">Empty reply.</em> : step.thought}
            </span>
          </span>
        </button>
      </article>
      {step.reminder && (
        <p className="flex items-center gap-2 pl-8 text-xs text-amber-800 dark:text-amber-300">
          <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M10 3v8M10 14.5v.5" strokeLinecap="round" />
          </svg>
          <span>
            <span className="font-semibold">Harness</span> · asks the agent to call <code className="font-mono">submit</code>: a
            plain-text answer is not recorded.
          </span>
        </p>
      )}
    </div>
  );
}
