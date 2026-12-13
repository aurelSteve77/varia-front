import { formatEur } from "@/lib/demo";
import type { Episode } from "@/lib/types";

export function AnswerCard({ episode }: { episode: Episode }) {
  const answer = episode.answer;
  const reward = episode.reward;
  if (!answer) return <p className="text-red-700">No answer submitted.</p>;
  const segment = Object.entries(answer.cause?.segment ?? {})
    .map(([k, v]) => `${k} = ${v}`)
    .join(", ");
  return (
    <div className="rounded-xl border border-zinc-200 p-5">
      <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
        <dt className="text-zinc-500">Verdict</dt>
        <dd className="font-semibold">{answer.verdict}</dd>
        {answer.cause && (
          <>
            <dt className="text-zinc-500">Cause</dt>
            <dd>
              <code>{answer.cause.node}</code> on {segment}
            </dd>
          </>
        )}
        {answer.impact_eur != null && (
          <>
            <dt className="text-zinc-500">Impact</dt>
            <dd>{formatEur(answer.impact_eur)}</dd>
          </>
        )}
        <dt className="text-zinc-500">Evidence</dt>
        <dd className="font-mono text-xs">{(answer.evidence ?? []).join(" · ")}</dd>
      </dl>
      {reward && (
        <p className="mt-4 border-t border-zinc-100 pt-3 text-sm text-zinc-600">
          Reward <span className="font-semibold text-zinc-900">{reward.total.toFixed(2)}</span>{" "}
          (cause {reward.cause}, impact {reward.impact.toFixed(2)}, evidence{" "}
          {reward.evidence.toFixed(2)}, efficiency {reward.efficiency.toFixed(2)})
        </p>
      )}
    </div>
  );
}
