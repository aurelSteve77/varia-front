import { GITHUB, SPEC_URL } from "@/lib/project";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-zinc-400">
        <p>
          Varia is an open research project by Steve Aurel. Code under MIT. Demo data derived from
          the{" "}
          <a className="underline hover:text-zinc-900 dark:hover:text-zinc-100" href="https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce">
            Olist dataset
          </a>{" "}
          (CC BY-NC-SA 4.0).
        </p>
        <div className="flex gap-4">
          <a className="hover:text-zinc-900 dark:hover:text-zinc-100" href={SPEC_URL}>
            Specification
          </a>
          <a className="hover:text-zinc-900 dark:hover:text-zinc-100" href={GITHUB}>
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
