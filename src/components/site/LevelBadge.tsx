/** Curriculum level of a task: level 1 plants one cause, level 2 adds offsetting distractors. */
export function LevelBadge({ level }: { level: string }) {
  const hard = level !== "Level 1";
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
        hard ? "bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/10 dark:text-fuchsia-300" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
      }`}
    >
      {level}
    </span>
  );
}
