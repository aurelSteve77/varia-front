/** Small schematic drawings of the three task graphs, for the landing page. */
export function GraphIllustration({ kind }: { kind: "driver" | "schema" | "lineage" }) {
  const box = "fill-white stroke-zinc-300 dark:fill-zinc-800 dark:stroke-zinc-600";
  const text = "fill-zinc-700 text-[10px] font-mono dark:fill-zinc-300";
  const edge = "stroke-zinc-300 dark:stroke-zinc-600";
  const hot = "fill-indigo-50 stroke-indigo-500 dark:fill-indigo-500/15 dark:stroke-indigo-400";

  if (kind === "driver") {
    const segments = [40, 100, 160, 220];
    return (
      <svg viewBox="0 0 260 140" className="h-full w-full max-w-72" aria-label="Driver tree: revenue splits into segments, each into volume and price">
        <rect x="95" y="6" width="70" height="22" rx="6" className={box} />
        <text x="130" y="21" textAnchor="middle" className={text}>revenue</text>
        {segments.map((x, i) => (
          <g key={x}>
            <path d={`M130 28 L${x} 54`} className={edge} />
            <rect x={x - 22} y="54" width="44" height="20" rx="5" className={i === 2 ? hot : box} />
            <text x={x} y="67" textAnchor="middle" className={text}>seg {i + 1}</text>
          </g>
        ))}
        {[
          [138, "vol"],
          [182, "price"],
        ].map(([x, label]) => (
          <g key={label}>
            <path d={`M160 74 L${x} 102`} className={edge} />
            <rect x={(x as number) - 20} y="102" width="40" height="20" rx="5" className={label === "price" ? hot : box} />
            <text x={x} y="115" textAnchor="middle" className={text}>{label}</text>
          </g>
        ))}
        <circle cx="200" cy="102" r="4" className="fill-indigo-500" />
      </svg>
    );
  }

  if (kind === "schema") {
    const tables = [
      { x: 92, y: 52, w: 76, label: "fct_sales", fact: true },
      { x: 10, y: 10, w: 72, label: "dim_region" },
      { x: 178, y: 10, w: 76, label: "dim_category" },
      { x: 92, y: 108, w: 76, label: "fct_budget", fact: true },
      { x: 10, y: 100, w: 72, label: "tmp_extract", decoy: true },
      { x: 178, y: 100, w: 72, label: "raw_sales" },
    ];
    return (
      <svg viewBox="0 0 260 140" className="h-full w-full max-w-72" aria-label="Schema graph: fact tables linked to dimension tables by foreign keys">
        {[
          "M130 52 L46 32",
          "M130 52 L216 32",
          "M130 108 L46 32",
          "M130 108 L216 32",
        ].map((d) => (
          <path key={d} d={d} className={edge} strokeDasharray="3 3" />
        ))}
        {tables.map((t) => (
          <g key={t.label} opacity={t.decoy ? 0.45 : 1}>
            <rect x={t.x} y={t.y} width={t.w} height="22" rx="5" className={t.fact ? hot : box} strokeDasharray={t.decoy ? "3 2" : undefined} />
            <text x={t.x + t.w / 2} y={t.y + 15} textAnchor="middle" className={text}>{t.label}</text>
          </g>
        ))}
      </svg>
    );
  }

  const nodes = [
    { x: 8, label: "raw_sales" },
    { x: 94, label: "fct_sales", bug: true },
    { x: 180, label: "kpi_revenue" },
  ];
  return (
    <svg viewBox="0 0 260 140" className="h-full w-full max-w-72" aria-label="Lineage: raw_sales feeds fct_sales, which feeds the revenue KPI">
      <defs>
        <marker id="arrow-lineage" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" className="fill-zinc-400" />
        </marker>
      </defs>
      {nodes.slice(0, -1).map((n) => (
        <path key={n.label} d={`M${n.x + 72} 70 L${n.x + 92} 70`} className={edge} markerEnd="url(#arrow-lineage)" />
      ))}
      {nodes.map((n) => (
        <g key={n.label}>
          <rect
            x={n.x}
            y="58"
            width="72"
            height="24"
            rx="6"
            className={n.bug ? "fill-amber-50 stroke-amber-500 dark:fill-amber-500/15 dark:stroke-amber-400" : box}
          />
          <text x={n.x + 36} y="74" textAnchor="middle" className={text}>{n.label}</text>
        </g>
      ))}
      <text x="130" y="104" textAnchor="middle" className="fill-amber-700 text-[9px] dark:fill-amber-300">duplicating join</text>
      <path d="M130 82 L130 94" className="stroke-amber-500" strokeDasharray="2 2" />
    </svg>
  );
}
