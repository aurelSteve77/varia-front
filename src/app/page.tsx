import Link from "next/link";

const REPOS = [
  ["varia-common", "Shared models, taxonomy, reward and specification"],
  ["varia-ingest", "Public data: Olist, Online Retail II, SEC EDGAR, OFGL, ECB"],
  ["varia-env", "Environment generator: three graphs and planted causes"],
  ["varia-harness", "LangGraph agent, MCP tools, token proxy"],
  ["varia-linker", "Graph-aware schema linker"],
  ["varia-train", "SFT and GRPO on Hugging Face Jobs"],
  ["varia-eval", "varia-bench runner, baselines, ablations"],
] as const;

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-wide text-blue-700">Varia</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">
        A small open model that explains why the numbers moved.
      </h1>
      <p className="mt-4 text-lg text-zinc-600">
        Varia trains Qwen models (1.7B, then 4B) to investigate a data warehouse and explain a
        budget variance, with reinforcement learning inside a real LangGraph agent harness, on
        tasks grounded in public data.
      </p>
      <Link
        href="/demo"
        className="mt-8 inline-block rounded-lg bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800"
      >
        Watch an investigation
      </Link>
      <h2 className="mt-16 text-xl font-semibold">Repositories</h2>
      <ul className="mt-4 divide-y divide-zinc-100">
        {REPOS.map(([name, role]) => (
          <li key={name} className="flex justify-between gap-6 py-3 text-sm">
            <a
              className="font-mono font-medium text-blue-700 hover:underline"
              href={`https://github.com/aurelSteve77/${name}`}
            >
              {name}
            </a>
            <span className="text-right text-zinc-600">{role}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
