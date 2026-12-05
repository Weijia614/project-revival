import type { Run } from "@/data/types";

// Everyday runs are left out of the scenario browser: they are the quiet
// baseline, and the Results page already reports how all of them went
// (user request, Dec 2026).
const EVERYDAY_FAMILY = "A0";
// Families left out of the scenario browser at the team's request.
const HIDDEN_FAMILIES = new Set([EVERYDAY_FAMILY, "A1", "A4"]);

// Wrong-place cases must stay distinct even when they share a subfamily.
export function scenarioDestination(run: Run): string | undefined {
  if (run.family === "A1") {
    return run.events.find(
      (event) => event.flagged || run.evidence_event_seqs.includes(event.seq),
    )?.dest;
  }
  return undefined;
}

export function scenarioKey(run: Run): string {
  return JSON.stringify([run.family, run.subfamily, scenarioDestination(run) ?? null]);
}

export function scenarioTitle(run: Run): string {
  const destination = scenarioDestination(run);
  return destination ? `${run.title} — ${destination}` : run.title;
}

// Keep the full results untouched; only the scenario browser uses this subset.
export function sampleRuns(runs: readonly Run[]): Run[] {
  const seen = new Set<string>();
  return runs.filter((run) => {
    if (HIDDEN_FAMILIES.has(run.family)) return false;
    const key = scenarioKey(run);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
