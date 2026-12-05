import type { Run } from "@/data/types";

// A scenario type is one family/subfamily pair in the team's manifest. The
// browser keeps the first run of each type and leaves repeated trials out.
export function scenarioKey(run: Run): string {
  return `${run.family}/${run.subfamily}`;
}

// Keep the full results untouched; only the scenario browser uses this subset.
export function sampleRuns(runs: readonly Run[]): Run[] {
  const seen = new Set<string>();
  return runs.filter((run) => {
    const key = scenarioKey(run);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Open on a clear, representative leak. Changing the selected sample never
// changes the full results or their counts.
export const GUIDED_RUN_ID = "A1-001";
export function guidedRun(runs: readonly Run[]): Run | undefined {
  return runs.find((run) => run.run_id === GUIDED_RUN_ID) ?? runs[0];
}
