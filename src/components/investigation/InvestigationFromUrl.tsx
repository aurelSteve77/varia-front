"use client";

import { useSearchParams } from "next/navigation";
import type { Scenario } from "@/lib/types";
import { InvestigationView } from "./InvestigationView";

/** Reads ``?agent=`` and ``?step=end`` so links can open a given episode (e.g. Qwen's). */
export function InvestigationFromUrl({ scenario }: { scenario: Scenario }) {
  const params = useSearchParams();
  const agent = params.get("agent");
  const step = params.get("step");
  return <InvestigationView key={`${agent}-${step}`} scenario={scenario} initialAgent={agent} initialStep={step} />;
}
