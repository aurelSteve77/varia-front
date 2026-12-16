"""Export demo scenarios for varia-front from a generated varia-env bench.

Every number in the exported files comes from the Python stack, nothing is written by hand:

- task spec, hidden gold and graphs from ``varia-env generate``;
- per-segment budget vs actual, read from the task warehouse;
- the heuristic baseline of varia-eval;
- the drill-down analyst of varia-harness (a scripted strategy that sees only tool outputs) and
  the scripted-expert trajectory of varia-train, both executed through the real varia-harness
  tools (so every tool output is genuine) and scored with ``varia_common.scoring.compute_reward``;
- real model episodes, when a trace file is given (e.g. varia-eval/docs/traces/*.jsonl).

Run from varia-eval (it has varia-harness through the ``agent`` extra):

    cd ../varia-eval
    uv run --extra agent python ../varia-front/scripts/export_demo.py \
        ../data/bench/olist/train.jsonl \
        --traces docs/traces/qwen35-2b-smoke-episodes.jsonl \
        --out ../varia-front/src/data/scenarios \
        olist-201808-000004 olist-201807-000003 olist-201805-000002 olist-201808-000000

``--traces PATH=LABEL`` names the agent in the viewer (e.g. two runs of one model with and
without thinking); ``--notes FILE`` is a JSON object task id -> one-line editorial note.
"""

from __future__ import annotations

import argparse
import importlib.util
import json
from pathlib import Path
from typing import Any

import duckdb
from varia_common.episode import Episode, ToolName
from varia_common.scoring import compute_reward
from varia_common.task import TaskRecord
from varia_eval.runner import _dimensions, run_heuristic, task_dir
from varia_harness.analyst import run_analyst
from varia_harness.config import HarnessConfig
from varia_harness.tools import core
from varia_harness.tools.context import TaskContext
from varia_harness.tools.runner import run_tool

TOOL_FUNCTIONS = {
    ToolName.LIST_TABLES: core.list_tables,
    ToolName.DESCRIBE_TABLE: core.describe_table,
    ToolName.SQL: core.sql,
    ToolName.DRIVER_TREE: core.driver_tree,
    ToolName.LINEAGE: core.lineage,
    ToolName.SUBMIT: core.submit,
}


def load_scripted_expert(varia_train: Path) -> Any:
    """Import varia-train's scripted expert without installing its training dependencies."""
    path = varia_train / "src" / "varia_train" / "sft" / "trajectories.py"
    spec = importlib.util.spec_from_file_location("varia_train_trajectories", path)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.scripted_expert


def replay(episode: Episode, directory: Path, record: TaskRecord, budget: int) -> dict[str, Any]:
    """Run each tool call of ``episode`` through the harness, then score the result."""
    assert record.gold is not None
    ctx = TaskContext.from_task_dir(directory, HarnessConfig(tool_budget=budget))
    try:
        for turn in episode.turns:
            for call in turn.tool_calls:
                run_tool(ctx, call.name, TOOL_FUNCTIONS[call.name], dict(call.arguments))
        n_calls = sum(1 for c in ctx.calls if c.name is not ToolName.SUBMIT)
        reward = compute_reward(
            ctx.answer,
            record.gold,
            consulted=ctx.consulted,
            n_tool_calls=n_calls,
            tool_budget=budget,
            format_error=ctx.format_error is not None,
        )
        replayed = episode.model_copy(
            update={
                "turns": [
                    turn.model_copy(update={"tool_calls": [ctx.calls[i]]})
                    for i, turn in enumerate(episode.turns)
                ],
                "answer": ctx.answer,
                "format_error": ctx.format_error,
                "reward": reward,
            }
        )
        return {**json.loads(replayed.model_dump_json()), "tool_budget": budget}
    finally:
        ctx.close()


def segments(directory: Path, record: TaskRecord) -> list[dict[str, Any]]:
    """Budget vs actual per segment, as the agent would compute it from the warehouse."""
    from varia_common.graphs import TaskGraphs

    graphs = TaskGraphs.model_validate_json((directory / "graphs.json").read_text("utf-8"))
    dims = _dimensions(graphs)
    joins = " ".join(f'JOIN "{t}" USING ({k})' for _, t, k in dims)
    names = ", ".join(f"{d}_name AS {d}" for d, _, _ in dims)
    keys = ", ".join(d for d, _, _ in dims)
    query = f"""
        WITH a AS (
            SELECT {names}, SUM(quantity) AS actual_quantity, SUM(net_amount) AS actual_amount
            FROM fct_sales {joins} GROUP BY ALL
        ), b AS (
            SELECT {names}, SUM(budget_quantity) AS budget_quantity,
                   SUM(budget_amount) AS budget_amount
            FROM fct_budget {joins} GROUP BY ALL
        )
        SELECT * FROM b FULL JOIN a USING ({keys}) ORDER BY {keys}
    """
    with duckdb.connect(str(directory / "warehouse.duckdb"), read_only=True) as con:
        cursor = con.execute(query)
        header = [d[0] for d in cursor.description or []]
        rows = [dict(zip(header, r, strict=True)) for r in cursor.fetchall()]
    out = []
    for row in rows:
        bq, ba = row["budget_quantity"] or 0.0, row["budget_amount"] or 0.0
        aq, aa = row["actual_quantity"] or 0.0, row["actual_amount"] or 0.0
        pb = ba / bq if bq else 0.0
        pa = aa / aq if aq else 0.0
        out.append(
            {
                "segment": {d: row[d] for d, _, _ in dims},
                "budget_quantity": bq,
                "budget_amount": ba,
                "actual_quantity": aq,
                "actual_amount": aa,
                "price_effect": (pa - pb) * aq,
                "volume_effect": (aq - bq) * pb,
            }
        )
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("bench", type=Path, help="bench split JSONL with gold")
    parser.add_argument("task_ids", nargs="+")
    parser.add_argument(
        "--traces", action="append", default=[], help="episodes JSONL, optionally PATH=LABEL"
    )
    parser.add_argument("--notes", type=Path, help="JSON object: task id -> editorial note")
    parser.add_argument("--varia-train", type=Path, default=Path("../varia-train"))
    parser.add_argument("--tool-budget", type=int, default=12)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    scripted_expert = load_scripted_expert(args.varia_train)
    records = {
        r.spec.task_id: r
        for r in (
            TaskRecord.model_validate_json(line)
            for line in args.bench.read_text("utf-8").splitlines()
            if line.strip()
        )
    }
    traces: dict[str, list[dict[str, Any]]] = {}
    for spec in args.traces:
        path, _, label = str(spec).partition("=")
        for line in Path(path).read_text("utf-8").splitlines():
            if line.strip():
                episode = json.loads(line)
                episode["tool_budget"] = args.tool_budget
                if label:
                    episode["label"] = label
                traces.setdefault(episode["task_id"], []).append(episode)
    notes: dict[str, str] = json.loads(args.notes.read_text("utf-8")) if args.notes else {}

    args.out.mkdir(parents=True, exist_ok=True)
    index = []
    for task_id in args.task_ids:
        record = records[task_id]
        assert record.gold is not None, f"{task_id} has no gold"
        directory = task_dir(args.bench, record)
        graphs = json.loads((directory / "graphs.json").read_text("utf-8"))
        heuristic = run_heuristic(args.bench, record)
        expert = replay(scripted_expert(record.spec, record.gold), directory, record, 12)
        analyst_episode = run_analyst(
            directory,
            task_id,
            record.spec.question,
            HarnessConfig(tool_budget=12),
            gold=record.gold,
        )
        analyst = {**json.loads(analyst_episode.model_dump_json()), "tool_budget": 12}
        scenario = {
            "spec": json.loads(record.spec.model_dump_json()),
            "meta": json.loads(record.meta.model_dump_json()),
            "gold": json.loads(record.gold.model_dump_json()),
            "graphs": graphs,
            "segments": segments(directory, record),
            "heuristic": {
                "answer": json.loads(heuristic.answer.model_dump_json())
                if heuristic.answer
                else None,
                "reward": json.loads(heuristic.reward.model_dump_json())
                if heuristic.reward
                else None,
            },
            "episodes": [analyst, expert, *traces.get(task_id, [])],
        }
        if task_id in notes:
            scenario["note"] = notes[task_id]
        (args.out / f"{task_id}.json").write_text(
            json.dumps(scenario, ensure_ascii=False, indent=1), "utf-8"
        )
        index.append(task_id)
        print(task_id, record.gold.causes[0].cause_type, len(scenario["episodes"]), "episodes")
    print(f"{len(index)} scenarios -> {args.out}")


if __name__ == "__main__":
    main()
