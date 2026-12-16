"use client";

import { useState } from "react";
import type { Step } from "@/lib/episode";
import { formatMoney, segmentLabel } from "@/lib/format";

const TOOL_META: Record<string, { label: string; tone: string; icon: string }> = {
  list_tables: { label: "list_tables", tone: "text-sky-600 bg-sky-50 dark:bg-sky-500/10 dark:text-sky-300", icon: "M3 5h14M3 10h14M3 15h14" },
  describe_table: { label: "describe_table", tone: "text-sky-600 bg-sky-50 dark:bg-sky-500/10 dark:text-sky-300", icon: "M3 4h14v12H3zM3 8h14M8 8v8" },
  sql: { label: "sql", tone: "text-violet-600 bg-violet-50 dark:bg-violet-500/10 dark:text-violet-300", icon: "M10 3c4 0 7 1.3 7 3s-3 3-7 3-7-1.3-7-3 3-3 7-3ZM3 6v8c0 1.7 3 3 7 3s7-1.3 7-3V6M3 10c0 1.7 3 3 7 3s7-1.3 7-3" },
  driver_tree: { label: "driver_tree", tone: "text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 dark:text-indigo-300", icon: "M10 3v4M10 7l-5 5M10 7l5 5M5 12v4M15 12v4" },
  lineage: { label: "lineage", tone: "text-amber-700 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-300", icon: "M3 10h4M13 10h4M7 7h6v6H7z" },
  submit: { label: "submit", tone: "text-emerald-700 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-300", icon: "m4 10 4 4 8-8" },
};

interface Props {
  step: Step;
  index: number;
  current: boolean;
  overBudget: boolean;
  currency: string;
  onSelect: () => void;
}

export function ToolCallCard({ step, index, current, overBudget, currency, onSelect }: Props) {
  const { thought, reasoning } = step;
  const call = step.call;
  if (!call) return null;
  const meta = TOOL_META[call.name] ?? TOOL_META.sql;
  const output = call.output ?? "";
  const status = classify(output, call.error);

  return (
    <article
      className={`rounded-xl border transition ${
        current
          ? "border-indigo-300 shadow-md shadow-indigo-500/5 ring-1 ring-indigo-300 dark:border-indigo-500/50 dark:ring-indigo-500/30"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      {reasoning && <Reasoning text={reasoning} />}
      {thought && <Thought text={thought} />}
      <button type="button" onClick={onSelect} className="flex w-full items-center gap-3 px-4 pt-3 text-left">
        <span className="w-5 text-right font-mono text-xs text-zinc-400 tabular-nums">{index + 1}</span>
        <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-xs font-semibold ${meta.tone}`}>
          <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={meta.icon} />
          </svg>
          {meta.label}
        </span>
        {call.name !== "sql" && call.name !== "submit" && <InlineArgs args={call.arguments ?? {}} />}
        <span className="ml-auto flex items-center gap-2">
          {overBudget && (
            <span className="rounded bg-red-50 px-1.5 py-0.5 text-[11px] font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300">over budget</span>
          )}
          <StatusDot status={status} />
        </span>
      </button>
      <div className="space-y-3 px-4 pt-3 pb-4">
        {call.name === "sql" && typeof call.arguments?.query === "string" && <SqlBlock query={call.arguments.query} />}
        {call.name === "submit" ? (
          <SubmitArgs args={call.arguments ?? {}} currency={currency} output={output} />
        ) : (
          <ToolOutput name={call.name} output={output} status={status} />
        )}
        {(call.consulted ?? []).length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-zinc-400">inspected</span>
            {(call.consulted ?? []).map((ref) => (
              <span
                key={`${ref.kind}:${ref.ref}`}
                className="rounded border border-zinc-200 px-1.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
              >
                {ref.kind === "driver" ? "dag:" : ref.kind === "lineage" ? "lineage:" : ""}
                {ref.ref}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

type Status = "ok" | "error" | "budget" | "invalid";

function classify(output: string, error: string | null | undefined): Status {
  if (output.startsWith("Tool budget exhausted")) return "budget";
  if (output.startsWith("INVALID")) return "invalid";
  if (error || output.startsWith("ERROR") || output.startsWith("BLOCKED") || output.startsWith("Unknown")) return "error";
  return "ok";
}

function StatusDot({ status }: { status: Status }) {
  const map: Record<Status, [string, string]> = {
    ok: ["bg-emerald-500", "ok"],
    error: ["bg-red-500", "error"],
    budget: ["bg-amber-500", "refused: budget"],
    invalid: ["bg-red-500", "invalid answer"],
  };
  const [color, label] = map[status];
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
      <span className={`size-1.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}

export function Thought({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 220;
  return (
    <div className="border-b border-zinc-100 bg-zinc-50/80 px-4 py-3 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300">
      <p className={`whitespace-pre-wrap ${!open && long ? "line-clamp-3" : ""}`}>
        <span className="mr-1.5 text-xs font-medium text-zinc-400">says</span>
        {text}
      </p>
      {long && (
        <button type="button" onClick={() => setOpen((o) => !o)} className="mt-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          {open ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}

function InlineArgs({ args }: { args: Record<string, unknown> }) {
  const entries = Object.entries(args);
  if (!entries.length) return null;
  return (
    <code className="min-w-0 truncate font-mono text-xs text-zinc-600 dark:text-zinc-400">
      {entries.map(([k, v]) => `${k}=${typeof v === "string" ? v : JSON.stringify(v)}`).join(" ")}
    </code>
  );
}

const SQL_KEYWORDS =
  /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|HAVING|LIMIT|JOIN|LEFT|RIGHT|FULL|ON|USING|AS|AND|OR|IN|WITH|SUM|COUNT|AVG|MIN|MAX|DISTINCT|BY|DESC|ASC|CASE|WHEN|THEN|ELSE|END|NOT|NULL|IS)\b/gi;

function SqlBlock({ query }: { query: string }) {
  const parts = query.split(SQL_KEYWORDS);
  return (
    <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-xs leading-5 text-zinc-200 dark:bg-black/60">
      <code>
        {parts.map((part, i) =>
          i % 2 === 1 ? (
            <span key={i} className="font-semibold text-violet-300">
              {part.toUpperCase()}
            </span>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
      </code>
    </pre>
  );
}

function ToolOutput({ name, output, status }: { name: string; output: string; status: Status }) {
  if (status === "budget") {
    return <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">{output}</p>;
  }
  if (status !== "ok") {
    return (
      <pre className="overflow-x-auto rounded-lg bg-red-50 px-3 py-2 font-mono text-xs whitespace-pre-wrap text-red-800 dark:bg-red-500/10 dark:text-red-200">
        {output}
      </pre>
    );
  }
  if (name === "sql") return <ResultTable output={output} />;
  if (name === "driver_tree") return <DriverOutput output={output} />;
  if (name === "list_tables") {
    return (
      <ul className="flex flex-wrap gap-1.5">
        {output.split("\n").map((line) => {
          const decoy = line.startsWith("tmp_");
          return (
            <li
              key={line}
              className={`rounded-md px-2 py-1 font-mono text-[11px] ${decoy ? "bg-zinc-50 text-zinc-400 dark:bg-zinc-900" : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}`}
            >
              {line}
            </li>
          );
        })}
      </ul>
    );
  }
  if (name === "describe_table") {
    const [cols, examples] = output.split("\nexamples:");
    return (
      <div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
          {cols.split("\n").map((line) => {
            const [col, type] = line.split(": ");
            return (
              <li key={line} className="flex justify-between gap-2 font-mono text-[11px]">
                <span className="truncate text-zinc-800 dark:text-zinc-200">{col}</span>
                <span className="text-zinc-400">{type}</span>
              </li>
            );
          })}
        </ul>
        {examples && <p className="mt-2 truncate font-mono text-[11px] text-zinc-400">examples: {examples.trim()}</p>}
      </div>
    );
  }
  return (
    <pre className="max-h-48 overflow-auto rounded-lg bg-zinc-50 px-3 py-2 font-mono text-xs whitespace-pre-wrap text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
      {output}
    </pre>
  );
}

function ResultTable({ output }: { output: string }) {
  const lines = output.split("\n").filter((l) => l.length > 0);
  const [header, ...rows] = lines.map((l) => l.split(" | "));
  if (!header) return null;
  const shown = rows.slice(0, 8);
  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
      <table className="w-full font-mono text-[11px]">
        <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-900">
          <tr>
            {header.map((h, i) => (
              <th key={i} className="px-3 py-1.5 text-left font-medium whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {shown.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} className="px-3 py-1 whitespace-nowrap text-zinc-700 tabular-nums dark:text-zinc-300">
                  {formatCell(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > shown.length && (
        <p className="border-t border-zinc-100 px-3 py-1.5 text-[11px] text-zinc-400 dark:border-zinc-800">
          + {rows.length - shown.length} more rows returned to the agent
        </p>
      )}
    </div>
  );
}

function formatCell(cell: string): string {
  if (/^-?\d+\.\d{3,}$/.test(cell)) return Number(cell).toLocaleString("en-GB", { maximumFractionDigits: 2 });
  return cell;
}

function DriverOutput({ output }: { output: string }) {
  let parsed: { node: string; op: string; children: string[] } | null = null;
  try {
    parsed = JSON.parse(output);
  } catch {
    return <pre className="font-mono text-xs">{output}</pre>;
  }
  if (!parsed) return null;
  const shown = parsed.children.slice(0, 8);
  return (
    <div className="text-xs">
      <p className="text-zinc-500">
        <span className="font-mono text-zinc-800 dark:text-zinc-200">{parsed.node}</span> ={" "}
        {parsed.op === "leaf" ? "leaf (no children)" : parsed.op === "sum" ? "sum of" : "product of"}
        {parsed.children.length > 0 && ` ${parsed.children.length} nodes`}
      </p>
      {shown.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {shown.map((c) => (
            <li key={c} className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
              {c}
            </li>
          ))}
          {parsed.children.length > shown.length && (
            <li className="px-1 py-0.5 text-[11px] text-zinc-400">+{parsed.children.length - shown.length} more</li>
          )}
        </ul>
      )}
    </div>
  );
}

interface SubmitPayload {
  verdict?: string;
  cause?: { node?: string; segment?: Record<string, string> } | null;
  impact_eur?: number | null;
  explanation?: string;
}

function SubmitArgs({ args, currency, output }: { args: Record<string, unknown>; currency: string; output: string }) {
  const payload = ("answer" in args ? args.answer : args) as SubmitPayload;
  const invalid = output.startsWith("INVALID");
  return (
    <div className={`rounded-lg border p-3 text-sm ${invalid ? "border-red-200 bg-red-50/60 dark:border-red-500/30 dark:bg-red-500/5" : "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5"}`}>
      <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
        <dt className="text-zinc-500">verdict</dt>
        <dd className="font-medium">{payload.verdict ?? "—"}</dd>
        <dt className="text-zinc-500">cause</dt>
        <dd>
          {payload.cause ? (
            <>
              <code className="font-mono">{payload.cause.node}</code>
              {payload.cause.segment && Object.keys(payload.cause.segment).length > 0 && (
                <span className="text-zinc-500"> on {segmentLabel(payload.cause.segment)}</span>
              )}
            </>
          ) : (
            <span className="text-zinc-400">null</span>
          )}
        </dd>
        <dt className="text-zinc-500">impact</dt>
        <dd className="tabular-nums">{payload.impact_eur != null ? formatMoney(payload.impact_eur, currency, { sign: true }) : "—"}</dd>
        {payload.explanation && (
          <>
            <dt className="text-zinc-500">why</dt>
            <dd className="text-zinc-700 dark:text-zinc-300">{payload.explanation}</dd>
          </>
        )}
      </dl>
      <p className={`mt-2 text-xs ${invalid ? "text-red-700 dark:text-red-300" : "text-emerald-700 dark:text-emerald-300"}`}>{output}</p>
    </div>
  );
}

/** The model's own reasoning (Qwen ``<think>`` block), collapsed by default. */
export function Reasoning({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-zinc-100 bg-amber-50/40 px-4 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-amber-500/5 dark:text-zinc-400">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-1.5 text-left font-medium text-amber-800 dark:text-amber-300"
      >
        <svg viewBox="0 0 20 20" className={`size-3 transition ${open ? "rotate-90" : ""}`} fill="currentColor" aria-hidden>
          <path d="M7 4l7 6-7 6V4Z" />
        </svg>
        reasoning
        <span className="font-normal text-zinc-400">· {text.split(/\s+/).length} words</span>
      </button>
      <p className={`mt-1 whitespace-pre-wrap italic ${open ? "" : "line-clamp-2"}`}>{text}</p>
    </div>
  );
}
