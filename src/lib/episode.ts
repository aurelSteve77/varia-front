import type { AgentAnswer, Scenario, ScenarioEpisode, ToolCall } from "@/lib/types";
import { segmentKey } from "@/lib/format";

/** One tool call of an episode, with the reasoning text of its turn (first call only). */
export interface Step {
  turn: number;
  thought: string;
  call: ToolCall;
}

export function stepsOf(episode: ScenarioEpisode | null): Step[] {
  if (!episode) return [];
  return (episode.turns ?? []).flatMap((turn) =>
    (turn.tool_calls ?? []).map((call, i) => ({
      turn: turn.index,
      thought: i === 0 ? (turn.assistant_text ?? "").trim() : "",
      call,
    })),
  );
}

/** What the agent has looked at after ``upTo`` steps: segments, driver leaves, lineage nodes. */
export interface Attention {
  segments: Set<string>;
  drivers: Set<string>;
  lineage: Set<string>;
  tables: Set<string>;
}

export function attentionOf(steps: Step[], upTo: number): Attention {
  const att: Attention = { segments: new Set(), drivers: new Set(), lineage: new Set(), tables: new Set() };
  for (const step of steps.slice(0, upTo + 1)) {
    for (const ref of step.call.consulted ?? []) {
      if (ref.kind === "driver") {
        att.drivers.add(ref.ref);
        const [, ...seg] = ref.ref.split("/");
        if (seg.length) att.segments.add(seg.join("/"));
      } else if (ref.kind === "lineage") {
        att.lineage.add(ref.ref);
      } else {
        att.tables.add(ref.ref.split(".")[0]);
      }
    }
  }
  return att;
}

/** Where an answer points: a segment key and a driver leaf, or a lineage node for data causes. */
export function targetOf(answer: AgentAnswer | null | undefined): { segment: string | null; node: string | null; verdict: string } | null {
  if (!answer) return null;
  return {
    verdict: answer.verdict,
    segment: answer.cause?.segment && Object.keys(answer.cause.segment).length ? segmentKey(answer.cause.segment) : null,
    node: answer.cause?.node ?? null,
  };
}

export function goldTarget(s: Scenario): { segment: string | null; node: string | null; verdict: string } {
  const main = s.gold.causes[0];
  const seg = main?.segment && Object.keys(main.segment).length ? segmentKey(main.segment) : null;
  const node = main?.driver_node ? main.driver_node.split("/")[0] : null;
  return { verdict: s.gold.verdict, segment: seg, node };
}

/** Rows and columns of the segment grid: the dimension with more values goes on rows. */
export function gridDims(s: Scenario): { rowDim: string; colDim: string; rows: string[]; cols: string[] } {
  const dims = Object.keys(s.segments[0]?.segment ?? {});
  const values = (d: string) => [...new Set(s.segments.map((r) => r.segment[d]))];
  const [a, b] = dims;
  const [rowDim, colDim] = values(a).length >= values(b).length ? [a, b] : [b, a];
  const order = (d: string) =>
    values(d).sort((x, y) => (x === "other" ? 1 : y === "other" ? -1 : x.localeCompare(y)));
  return { rowDim, colDim, rows: order(rowDim), cols: order(colDim) };
}

/** Segment key in the generator's dimension order (driver node ids use that order). */
export function keyFor(s: Scenario, values: Record<string, string>): string {
  const dims = Object.keys(s.segments[0]?.segment ?? {});
  return dims.map((d) => values[d]).join("/");
}
