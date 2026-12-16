"use client";

import { useEffect, useRef } from "react";
import type { Step } from "@/lib/episode";
import type { ScenarioEpisode } from "@/lib/types";
import { MessageCard } from "./MessageCard";
import { ToolCallCard } from "./ToolCallCard";

interface Props {
  episode: ScenarioEpisode;
  steps: Step[];
  step: number;
  playing: boolean;
  currency: string;
  onStep: (step: number) => void;
  onTogglePlay: () => void;
}

export function EpisodePlayer({ episode, steps, step, playing, currency, onStep, onTogglePlay }: Props) {
  const last = steps.length - 1;
  const budget = episode.tool_budget;
  const used = steps.slice(0, step + 1).filter((s) => s.call && s.call.name !== "submit").length;
  const over = used > budget;
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-step="${step}"]`);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.bottom > window.innerHeight || rect.top < 64) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [step]);

  return (
    <div>
      <div className="sticky top-14 z-20 -mx-4 border-b border-zinc-200 bg-white/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-4 dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            <IconButton label="Restart" onClick={() => onStep(0)} disabled={step === 0}>
              <path d="M4 4v12M16 4 8 10l8 6V4Z" />
            </IconButton>
            <IconButton label="Previous step" onClick={() => onStep(Math.max(step - 1, 0))} disabled={step === 0}>
              <path d="M13 4 6 10l7 6" />
            </IconButton>
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden>
                {playing ? <path d="M6 4h3v12H6zM11 4h3v12h-3z" /> : <path d="M6 4l10 6-10 6V4Z" />}
              </svg>
              {playing ? "Pause" : step >= last ? "Replay" : "Play"}
            </button>
            <IconButton label="Next step" onClick={() => onStep(Math.min(step + 1, last))} disabled={step >= last}>
              <path d="m7 4 7 6-7 6" />
            </IconButton>
            <IconButton label="Show all steps" onClick={() => onStep(last)} disabled={step >= last}>
              <path d="M16 4v12M4 4l8 6-8 6V4Z" />
            </IconButton>
          </div>
          <div className="ml-auto flex items-center gap-4 text-xs text-zinc-500">
            <span className="tabular-nums">
              Step <span className="font-semibold text-zinc-900 dark:text-zinc-100">{step + 1}</span> / {steps.length}
            </span>
            <div className="flex items-center gap-2" title="Tool calls used against the episode's tool budget">
              <span className="hidden sm:inline">Budget</span>
              <div className="flex gap-0.5" aria-hidden>
                {Array.from({ length: Math.max(budget, used) }, (_, i) => (
                  <span
                    key={i}
                    className={`h-3 w-1.5 rounded-sm ${
                      i < used ? (i >= budget ? "bg-red-500" : "bg-indigo-500") : "bg-zinc-200 dark:bg-zinc-700"
                    }`}
                  />
                ))}
              </div>
              <span className={`tabular-nums ${over ? "font-semibold text-red-600 dark:text-red-400" : ""}`}>
                {used}/{budget}
              </span>
            </div>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={last}
          value={step}
          onChange={(e) => onStep(Number(e.target.value))}
          aria-label="Scrub through the episode"
          className="mt-3 h-1 w-full cursor-pointer accent-indigo-600"
        />
      </div>

      <ol ref={listRef} className="mt-5 space-y-3">
        {steps.slice(0, step + 1).map((s, i) => (
          <li key={i} data-step={i} className={i === step ? "animate-step-in" : undefined}>
            {s.call ? (
              <ToolCallCard
                step={s}
                index={i}
                current={i === step}
                overBudget={
                  s.call.name !== "submit" &&
                  steps.slice(0, i + 1).filter((x) => x.call && x.call.name !== "submit").length > budget
                }
                currency={currency}
                onSelect={() => onStep(i)}
              />
            ) : (
              <MessageCard step={s} index={i} current={i === step} onSelect={() => onStep(i)} />
            )}
          </li>
        ))}
      </ol>
      {step < last && (
        <button
          type="button"
          onClick={() => onStep(step + 1)}
          className="mt-3 w-full rounded-xl border border-dashed border-zinc-300 py-3 text-sm text-zinc-500 hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
        >
          {last - step} more step{last - step > 1 ? "s" : ""} · press → or click
        </button>
      )}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex size-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent dark:text-zinc-400 dark:hover:bg-zinc-800"
    >
      <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
