import type { Episode } from "@/lib/types";

/** Every tool call of the episode, in order, with its arguments and (truncated) output. */
export function EpisodeTimeline({ episode }: { episode: Episode }) {
  const calls = (episode.turns ?? []).flatMap((turn) => turn.tool_calls ?? []);
  return (
    <ol className="space-y-3">
      {calls.map((call, i) => (
        <li key={i} className="rounded-lg border border-zinc-200 p-3">
          <div className="flex items-baseline gap-3">
            <span className="w-6 text-right font-mono text-xs text-zinc-400">{i + 1}</span>
            <code className="font-semibold">{call.name}</code>
            <code className="truncate text-xs text-zinc-500">
              {JSON.stringify(call.arguments ?? {})}
            </code>
          </div>
          {call.output && (
            <pre className="mt-2 max-h-40 overflow-auto rounded bg-zinc-50 p-2 text-xs text-zinc-700">
              {call.output}
            </pre>
          )}
        </li>
      ))}
    </ol>
  );
}
