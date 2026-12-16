import type { AgentAnswer, Scenario, ScenarioEpisode, ToolCall } from "@/lib/types";
import { segmentKey } from "@/lib/format";

/**
 * One step of an episode: a tool call, or a reply with no tool call ("message").
 *
 * Small models often answer in prose instead of calling submit; the harness then reminds them
 * (or forces a final answer), so those replies are part of the trajectory and get a step.
 */
export interface Step {
  kind: "call" | "message";
  turn: number;
  /** Model reasoning, sent separately by the server and stored as a ``<think>`` block. */
  reasoning: string;
  /** Reply text of the turn (first call of the turn only). */
  thought: string;
  call: ToolCall | null;
  /** A message after which the harness asked the agent to call submit. */
  reminder: boolean;
}

/** Split Qwen-style ``<think>...</think>`` reasoning from the reply text. */
export function splitThink(text: string): { reasoning: string; reply: string } {
  const match = text.match(/^\s*<think>([\s\S]*?)<\/think>\s*/);
  if (!match) return { reasoning: "", reply: text.trim() };
  return { reasoning: match[1].trim(), reply: text.slice(match[0].length).trim() };
}

export function stepsOf(episode: ScenarioEpisode | null): Step[] {
  if (!episode) return [];
  const turns = episode.turns ?? [];
  return turns.flatMap((turn, t): Step[] => {
    const { reasoning, reply } = splitThink(turn.assistant_text ?? "");
    const calls = turn.tool_calls ?? [];
    const last = t === turns.length - 1;
    if (calls.length === 0) {
      if (last && !reasoning && !reply) return [];
      // A reply without tool call ends the agent loop: any later turn means the harness spoke.
      return [{ kind: "message", turn: turn.index, reasoning, thought: reply, call: null, reminder: !last }];
    }
    return calls.map((call, i) => ({
      kind: "call",
      turn: turn.index,
      reasoning: i === 0 ? reasoning : "",
      thought: i === 0 ? reply : "",
      call,
      reminder: false,
    }));
  });
}

/** Number of tool calls among the steps (messages excluded). */
export function callCount(steps: Step[]): number {
  return steps.filter((s) => s.call !== null).length;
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
    for (const ref of step.call?.consulted ?? []) {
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
