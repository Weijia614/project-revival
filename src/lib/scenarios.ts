import type { Run } from "@/data/types";

// Families left out of the scenario browser at the team's request: everyday
// (A0), wrong-place (A1), disguised (A4), tampering (A5) and around-the-
// observer (A6) runs are all hidden there (Dec 2026). The full results still
// count every run on the Results page.
const HIDDEN_FAMILIES = new Set(["A0", "A1", "A4", "A5", "A6"]);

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

// The single run the Scenarios page walks through, chosen by the team
// (Dec 2026): a full record sent to the analytics host, which the checker
// flags. It is picked by id, so the walkthrough never changes when the
// hidden-family list above changes.
export const GUIDED_RUN_ID = "A1-001";
export function guidedRun(runs: readonly Run[]): Run | undefined {
  return runs.find((run) => run.run_id === GUIDED_RUN_ID) ?? runs[0];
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
