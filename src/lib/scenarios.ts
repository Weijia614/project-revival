import type { Run } from "@/data/types";

// Keep the full results untouched; only the scenario browser uses this subset.
export function sampleRuns(runs: readonly Run[]): Run[] {
  const seen = new Set<string>();
  return runs.filter((run) => {
    const key = JSON.stringify([run.family, run.subfamily]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Every run that belongs to one scenario, so the browser can offer the others.
export function scenarioRuns(
  runs: readonly Run[],
  family: string,
  subfamily: string,
): Run[] {
  return runs.filter((run) => run.family === family && run.subfamily === subfamily);
}