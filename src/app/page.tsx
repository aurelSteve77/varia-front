import Link from "next/link";
import { GraphIllustration } from "@/components/site/GraphIllustration";
import { GitHubIcon } from "@/components/site/SiteHeader";
import {
  causeLabel,
  formatMoney,
  formatPct,
  monthLabel,
  segmentLabel,
  verdictClasses,
} from "@/lib/format";
import {
  GITHUB,
  HEURISTIC_RESULTS,
  PHASE0_URL,
  PHASES,
  REPOS,
  REWARD_TERMS,
  SPEC_URL,
  TAXONOMY,
} from "@/lib/project";
import { getScenario } from "@/lib/scenarios";

export default function Home() {
  return (
    <main>
      <Hero />
      <HowItWorks />
      <ThreeGraphs />
      <Taxonomy />
      <Results />
      <Roadmap />
      <Repositories />
    </main>
  );
}

function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance">{title}</h2>
      {children && <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">{children}</p>}
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_70%_-10%,rgb(99_102_241/0.12),transparent)]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Phase 0 complete · Dec 2026
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            A small open model that explains <span className="text-indigo-600 dark:text-indigo-400">why the numbers moved.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
            Varia trains Qwen3.5 (2B, then 4B) to do an FP&amp;A analyst&apos;s job: a KPI misses its
            budget, the agent investigates the warehouse with tools and names the driver, the segment
            and the amount. Trained with SFT then GRPO, inside a real LangGraph harness, on tasks with
            a planted, exactly known cause.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Watch an investigation
            </Link>
            <a
              href={SPEC_URL}
              className="rounded-lg border border-zinc-300 px-5 py-3 font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              Read the specification
            </a>
          </div>
        </div>
        <HeroCard />
      </div>
    </section>
  );
}

/** A real scenario, shown as the question an analyst would get and the answer Varia should give. */
function HeroCard() {
  const s = getScenario("olist-201808-000004");
  if (!s) return null;
  const { spec, gold } = s;
  const cause = gold.causes[0];
  const delta = spec.actual_value - spec.budget_value;
  return (
    <div className="relative">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/30">
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span className="font-mono">{spec.task_id}</span>
          <span>Olist · {monthLabel(spec.period.start)}</span>
        </div>
        <p className="mt-4 font-medium">{spec.question}</p>
        <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
          {[
            ["Budget", formatMoney(spec.budget_value, spec.currency, { compact: true })],
            ["Actual", formatMoney(spec.actual_value, spec.currency, { compact: true })],
            ["Variance", formatPct(delta / spec.budget_value)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
              <dt className="text-xs text-zinc-500">{k}</dt>
              <dd className="mt-1 font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 border-t border-dashed border-zinc-200 pt-5 dark:border-zinc-700">
          <p className="text-xs font-medium text-zinc-500">Expected answer</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${verdictClasses(gold.verdict)}`}>
              {gold.verdict}
            </span>
            <span className="font-medium">{causeLabel(cause.cause_type)}</span>
            <span className="text-zinc-500">on</span>
            <span className="font-medium">{segmentLabel(cause.segment)}</span>
          </div>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Impact{" "}
            <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {formatMoney(cause.impact, spec.currency, { sign: true })}
            </span>{" "}
            out of a {formatMoney(delta, spec.currency, { sign: true })} gap, found among{" "}
            {s.segments.length} segments.
          </p>
        </div>
      </div>
      <div aria-hidden className="absolute -inset-x-4 -bottom-4 -z-10 h-full rounded-3xl bg-indigo-500/5 dark:bg-indigo-400/5" />
    </div>
  );
}

const STEPS = [
  {
    title: "Generate a task with a known cause",
    body: "Real public sales data (Olist, Online Retail II) plus one planted cause: a price change, a volume drop, a duplicating join, a unit change… or nothing at all. An identifiability check rejects causes that would not stand out from budget noise.",
    meta: "varia-env",
  },
  {
    title: "Let the agent investigate",
    body: "A LangGraph agent gets a DuckDB warehouse and six tools: list_tables, describe_table, read-only sql, driver_tree, lineage and submit. It has a tool budget, and must answer with a verdict, a cause, an impact and its evidence.",
    meta: "varia-harness",
  },
  {
    title: "Score it against the hidden truth",
    body: "The same reward is used for training and evaluation. It pays for the right cause first, then the impact, then having actually looked at the evidence, then efficiency; it penalises invalid answers and blown budgets.",
    meta: "varia-common · varia-eval",
  },
] as const;

function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
      <SectionHeading eyebrow="How it works" title="Generated tasks, a real agent harness, one reward">
        Every training task has an exactly known answer, so the model can be rewarded for being
        right rather than for sounding right.
      </SectionHeading>
      <ol className="mt-12 grid gap-6 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="relative rounded-2xl border border-zinc-200 p-6 dark:border-zinc-800">
            <span className="flex size-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
              {i + 1}
            </span>
            <h3 className="mt-4 font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{step.body}</p>
            <p className="mt-4 font-mono text-xs text-zinc-500">{step.meta}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-col gap-6">
          <p className="font-mono text-base font-medium sm:text-xl">
            R = 0.5·C + 0.2·I + C·(0.2·E + 0.1·T) − 0.2·F
          </p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3 lg:grid-cols-5">
            {REWARD_TERMS.map((t) => (
              <div key={t.key}>
                <dt className="font-medium">
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">{t.symbol}</span> {t.label}
                </dt>
                <dd className="text-xs text-zinc-500">{t.help}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

const GRAPHS = [
  {
    kind: "driver" as const,
    title: "Causal driver graph",
    subtitle: "Where the cause hides",
    body: "Revenue = Σ segments (volume × price). Business causes are leaves of this tree, e.g. price/Southeast/auto.",
  },
  {
    kind: "schema" as const,
    title: "Schema graph",
    subtitle: "Where the data lives",
    body: "Tables, columns and foreign keys, with decoy tmp_extract_* tables. Used by the graph-aware schema linker (phase 4).",
  },
  {
    kind: "lineage" as const,
    title: "Lineage graph",
    subtitle: "How the KPI is computed",
    body: "raw_sales → fct_sales → kpi_revenue_monthly. Data causes are bugs planted in one of these nodes.",
  },
];

function ThreeGraphs() {
  return (
    <section className="border-y border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/30">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading eyebrow="Three graphs per task" title="The agent must know where to look">
          Each generated task ships with three graphs. The agent can walk them with tools, and the
          reward checks it actually inspected the gold evidence path.
        </SectionHeading>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {GRAPHS.map((g) => (
            <article key={g.kind} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex h-44 items-center justify-center border-b border-zinc-100 bg-gradient-to-b from-white to-zinc-50 p-4 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-900/40">
                <GraphIllustration kind={g.kind} />
              </div>
              <div className="p-6">
                <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">{g.subtitle}</p>
                <h3 className="mt-1 font-semibold">{g.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{g.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Taxonomy() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <SectionHeading eyebrow="Cause taxonomy" title="Business, data, or nothing at all">
        The verdict family comes first: did something happen in the market, is the pipeline
        broken, or is the gap just noise? Filled chips are implemented in generator v0.
      </SectionHeading>
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {TAXONOMY.map((family) => (
          <div key={family.family} className="rounded-2xl border border-zinc-200 p-6 dark:border-zinc-800">
            <span className={`rounded-md px-2 py-0.5 font-mono text-xs font-medium ring-1 ring-inset ${verdictClasses(family.family)}`}>
              {family.family}
            </span>
            <h3 className="mt-3 font-semibold">{family.title}</h3>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{family.blurb}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {family.causes.map((c) => (
                <li
                  key={c.label}
                  className={
                    c.live
                      ? "rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "rounded-full border border-dashed border-zinc-300 px-3 py-1 text-xs text-zinc-500 dark:border-zinc-700"
                  }
                >
                  {c.label}
                  <span className="sr-only">{c.live ? " (implemented)" : " (planned)"}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

const STATS = [
  { value: "100", label: "validated tasks", detail: "60 Olist · 40 Online Retail II" },
  { value: "72% / 83%", label: "heuristic cause accuracy", detail: "Olist / Online Retail II" },
  { value: "0%", label: "heuristic on data causes", detail: "it cannot see pipeline bugs" },
  { value: "0 / 2", label: "Qwen3.5-2B base, smoke test", detail: "false alarm, then invalid answer" },
] as const;

function Results() {
  return (
    <section id="results" className="scroll-mt-20 border-y border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/30">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading eyebrow="Phase 0 results" title="Level 1 is too easy for a decomposition, too hard for a base 2B model">
          A deterministic price/volume decomposition solves every business and control task and
          fails every data task. Phase 1 adds what a decomposition cannot handle.
        </SectionHeading>
        <dl className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <dd className="text-3xl font-semibold tracking-tight tabular-nums">{s.value}</dd>
              <dt className="mt-2 text-sm font-medium">{s.label}</dt>
              <p className="mt-1 text-xs text-zinc-500">{s.detail}</p>
            </div>
          ))}
        </dl>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <figure className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <figcaption className="flex items-baseline justify-between gap-4">
              <span className="font-semibold">Heuristic baseline, cause accuracy by planted cause</span>
              <span className="text-xs text-zinc-500">n tasks in brackets</span>
            </figcaption>
            <table className="mt-6 w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-zinc-500">
                  <th className="pb-2 font-medium">Cause</th>
                  <th className="pb-2 font-medium">Olist</th>
                  <th className="pb-2 font-medium">Online Retail II</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {HEURISTIC_RESULTS.map((r) => (
                  <tr key={r.cause}>
                    <td className="py-2.5 pr-4 font-medium whitespace-nowrap">{r.cause}</td>
                    {[r.olist, r.retail].map((cell, i) => (
                      <td key={i} className="w-2/5 py-2.5 pr-4">
                        <AccuracyBar acc={cell.acc} n={cell.n} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
          <div className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="font-semibold">Qwen3.5-2B through the harness</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Base model, no training, on CPU. The chain works end to end: LangGraph → OpenAI API →
              Qwen XML tool calls → in-process tools → scored episode. The model explores sensibly
              but fails at multi-table SQL, ignores its tool budget and raises false alarms: the
              expected starting point for SFT and RL.
            </p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Link href="/demo/olist-201808-000000?agent=qwen" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                Replay the false alarm →
              </Link>
              <a href={PHASE0_URL} className="text-sm font-medium text-zinc-600 hover:underline dark:text-zinc-400">
                Full phase 0 report
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AccuracyBar({ acc, n }: { acc: number; n: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 flex-1 rounded-full bg-zinc-100 dark:bg-zinc-800" role="img" aria-label={`${Math.round(acc * 100)}% of ${n} tasks`}>
        {acc > 0 && <div className="h-2 rounded-full bg-indigo-600 dark:bg-indigo-400" style={{ width: `${acc * 100}%` }} />}
      </div>
      <span className="w-16 text-right text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
        {Math.round(acc * 100)}% <span className="text-zinc-400">({n})</span>
      </span>
    </div>
  );
}

function Roadmap() {
  return (
    <section id="roadmap" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
      <SectionHeading eyebrow="Roadmap" title="From a benchmark to a 4B agent and a paper">
        About 20 hours a week and €50 a month of Hugging Face Jobs: every phase is sized to fit.
      </SectionHeading>
      <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PHASES.map((p) => (
          <li
            key={p.id}
            className={
              p.status === "next"
                ? "rounded-2xl border-2 border-indigo-600 p-5 dark:border-indigo-400"
                : "rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800"
            }
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-zinc-500">Phase {p.id}</span>
              <PhaseStatus status={p.status} />
            </div>
            <h3 className="mt-2 font-semibold">{p.name}</h3>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{p.goal}</p>
            <p className="mt-3 text-xs text-zinc-500">{p.when}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PhaseStatus({ status }: { status: string }) {
  const styles: Record<string, string> = {
    done: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300",
    next: "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300",
    planned: "bg-zinc-50 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status]}`}>
      {status === "done" ? "✓ done" : status}
    </span>
  );
}

function Repositories() {
  return (
    <section className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading eyebrow="Open source" title="Eight repositories, one shared contract">
          Pydantic models in varia-common are the single source of truth: Python repos import
          them, and this front end generates its TypeScript types from their JSON Schemas.
        </SectionHeading>
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {REPOS.map((r) => (
            <li key={r.name}>
              <a
                href={`${GITHUB}/${r.name}`}
                className="group flex h-full flex-col rounded-xl border border-zinc-200 p-4 transition hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:hover:border-indigo-500/50"
              >
                <span className="flex items-center gap-2 font-mono text-sm font-medium group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  <GitHubIcon className="size-3.5 text-zinc-400" />
                  {r.name}
                </span>
                <span className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{r.role}</span>
                <span className="mt-auto pt-3 text-xs text-zinc-500">{r.status}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl bg-zinc-900 p-8 text-white sm:flex-row sm:items-center dark:bg-zinc-800">
          <div>
            <h3 className="text-xl font-semibold">See it on real data</h3>
            <p className="mt-1 text-zinc-300">Five Olist tasks, a scripted expert, the heuristic and the base Qwen model.</p>
          </div>
          <Link href="/demo" className="rounded-lg bg-white px-5 py-3 font-medium text-zinc-900 hover:bg-zinc-100">
            Open the demo
          </Link>
        </div>
      </div>
    </section>
  );
}
