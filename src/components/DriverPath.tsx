import type { TaskGraphs } from "@/lib/types";

/** Path from the KPI root to the node the agent blamed, read from the driver graph. */
export function DriverPath({ graphs, target }: { graphs: TaskGraphs; target: string }) {
  const nodes = new Map(graphs.drivers.nodes.map((n) => [n.id, n]));
  const path: string[] = [];
  const visit = (id: string, trail: string[]): boolean => {
    const next = [...trail, id];
    if (id === target) {
      path.push(...next);
      return true;
    }
    return (nodes.get(id)?.children ?? []).some((child) => visit(child, next));
  };
  visit(graphs.drivers.root, []);

  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {path.map((id, i) => (
        <li key={id} className="flex items-center gap-2">
          <span
            className={
              i === path.length - 1
                ? "rounded-md border-2 border-blue-600 bg-blue-50 px-2 py-1 font-semibold text-blue-900"
                : "rounded-md border border-zinc-300 px-2 py-1"
            }
          >
            {nodes.get(id)?.label ?? id}
          </span>
          {i < path.length - 1 && <span aria-hidden>→</span>}
        </li>
      ))}
    </ol>
  );
}
