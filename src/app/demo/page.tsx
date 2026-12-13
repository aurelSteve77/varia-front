import type { Metadata } from "next";
import { AnswerCard } from "@/components/AnswerCard";
import { DriverPath } from "@/components/DriverPath";
import { EpisodeTimeline } from "@/components/EpisodeTimeline";
import { demoEpisode, demoGraphs, demoTask, formatEur } from "@/lib/demo";

export const metadata: Metadata = { title: "Varia · demo investigation" };

export default function DemoPage() {
  const variance = demoTask.actual_value - demoTask.budget_value;
  const target = demoEpisode.answer?.cause
    ? `${demoEpisode.answer.cause.node}/${Object.values(demoEpisode.answer.cause.segment ?? {}).join("/")}`
    : demoGraphs.drivers.root;
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <p className="text-sm text-zinc-500">
        Task <code>{demoTask.task_id}</code> · agent <code>{demoEpisode.model}</code>
      </p>
      <h1 className="mt-2 text-2xl font-semibold">{demoTask.question}</h1>
      <p className="mt-2 text-zinc-600">
        Budget {formatEur(demoTask.budget_value)}, actual {formatEur(demoTask.actual_value)},
        variance <span className="font-semibold">{formatEur(variance)}</span>.
      </p>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Where the agent found the cause</h2>
        <DriverPath graphs={demoGraphs} target={target} />
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Answer</h2>
        <AnswerCard episode={demoEpisode} />
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Investigation</h2>
        <EpisodeTimeline episode={demoEpisode} />
      </section>
    </main>
  );
}
