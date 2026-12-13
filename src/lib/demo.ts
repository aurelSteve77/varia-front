import episodeJson from "@/data/demo/episode.json";
import graphsJson from "@/data/demo/graphs.json";
import taskJson from "@/data/demo/task.json";
import type { Episode, TaskGraphs, TaskSpec } from "@/lib/types";

/**
 * Static demo scenario produced by varia-env + varia-harness tools + the scripted expert of
 * varia-train. Later, scenarios will be fetched from a live harness API
 * (NEXT_PUBLIC_VARIA_API_URL) that runs the trained Qwen agent.
 */
export const demoTask = taskJson as TaskSpec;
export const demoGraphs = graphsJson as unknown as TaskGraphs;
export const demoEpisode = episodeJson as unknown as Episode;

export function formatEur(value: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}
