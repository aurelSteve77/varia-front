# varia-front

Next.js demo of **Varia**: watch a small open model investigate a data warehouse and explain why
a KPI deviates from its budget.

Part of the Varia project. Full specification:
[varia-common/docs/SPEC.md](https://github.com/aurelSteve77/varia-common/blob/main/docs/SPEC.md).

## Pages

| Route | Content |
| --- | --- |
| `/` | Project pitch: how it works, the three graphs, cause taxonomy, phase 0 results, roadmap, repos |
| `/demo` | Gallery of demo scenarios (level 1 and level 2) with each agent's reward |
| `/demo/[taskId]` | One investigation: step-by-step replay of an agent's trajectory, variance heatmap by segment with row and column totals, price/volume drivers, lineage, answer vs planted cause and reward breakdown |

The replay shows every step of a trajectory, not only tool calls: the model's reasoning
(collapsible, from Qwen's `<think>` block), replies in plain text that the harness does not
record as answers, and the harness asking again for a `submit` call. The Σ row and column of the
heatmap show why level 2 is hard: distractors light up cells but cancel out in the totals.

Deep links: `?agent=` takes any fragment of an agent's label (`analyst`, `expert`, `qwen`,
`heuristic`) and opens that episode; `?step=end` shows every step.

## Demo data

`src/data/scenarios/` holds real output of the Python stack, exported by
[`scripts/export_demo.py`](scripts/export_demo.py): tasks from `varia-env generate` on Olist
(generator v0), per-segment budget vs actual read from each task warehouse, the varia-eval
heuristic, the varia-harness drill-down analyst and the varia-train scripted expert, both executed
through the real varia-harness tools, and model traces: the Qwen3.5-2B smoke test of
`varia-eval/docs/traces/` and qwen3:0.6b on Ollama, with and without thinking. Every JSON file
in that folder is loaded at build time.

```bash
# in varia-env: generate tasks (seeds are deterministic)
uv run varia-env generate --warehouse ../data/varia_public.duckdb --view olist__orders_flat \
    --months 2018-05 --months 2018-06 --months 2018-07 --months 2018-08 --n 20 \
    --out ../data/bench/olist
# in varia-eval: export scenarios
uv run --extra agent python ../varia-front/scripts/export_demo.py ../data/bench/olist/train.jsonl \
    --traces docs/traces/qwen35-2b-smoke-episodes.jsonl --out ../varia-front/src/data/scenarios \
    olist-201808-000004 olist-201807-000003 olist-201805-000002 olist-201808-000000 olist-201805-000018
# level 1 + level 2 tasks with labelled qwen3:0.6b traces (varia-eval run ... --out ../runs/<name>)
uv run --extra agent python ../varia-front/scripts/export_demo.py ../data/bench/mixed/dev.jsonl \
    --traces "../runs/qwen3-0.6b-nothink/episodes.jsonl=qwen3:0.6b · no thinking" \
    --traces "../runs/qwen3-0.6b-think/episodes.jsonl=qwen3:0.6b · thinking" \
    --out ../varia-front/src/data/scenarios olist-201806-000070 olist-201808-000080 olist-201806-000061 \
    olist-201807-000049 olist-201807-000083 olist-201807-000050
```

`--traces PATH=LABEL` names the agent in the viewer; `--notes FILE` (JSON, task id -> note)
adds editorial notes, otherwise `src/lib/scenarios.ts` provides them.

Next step: fetch live episodes from a harness API (`NEXT_PUBLIC_VARIA_API_URL`) running the
trained Qwen agent.

## Types shared with Python

TypeScript types are generated from the Pydantic models of
[varia-common](https://github.com/aurelSteve77/varia-common), so the front and the Python repos
cannot drift apart:

```bash
# in varia-common
uv run varia-common export-schemas ../varia-front/schemas
# here
npm run gen:types      # schemas/*.schema.json -> src/lib/generated/*.d.ts
```

Import them from `@/lib/types`.

## Develop

Requires Node.js 22+.

```bash
npm install
npm run dev            # http://localhost:3000
npm run lint
npm run build
```

Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. See `AGENTS.md`
before relying on older Next.js conventions.

## License

MIT
