/** Varia mark: a budget line and an actual line that diverge. */
export function Logo({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <rect width="24" height="24" rx="6" className="fill-indigo-600" />
      <path d="M5 15.5h14" stroke="white" strokeOpacity=".45" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1.5 2.5" />
      <path d="M5 15.5c3 0 4-1 5.5-3.5S14 7 19 7" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <circle cx="19" cy="7" r="1.8" fill="white" />
    </svg>
  );
}
