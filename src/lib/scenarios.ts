import type { Run } from "@/data/types";

// A short, readable label for the host a recorded event went to.
function hostLabel(dest: string): string {
  try {
    return new URL(dest).hostname.split(".")[0] ?? dest;
  } catch {
    return dest;
  }
}

// Destination-specific cases must stay distinct even when they share a subfamily.
export function scenarioDestination(run: Run): string | undefined {
  if (run.family === "A1") {
    return run.events.find((event) => event.flagged || run.evidence_event_seqs.includes(event.seq))?.dest;
  }
  if (run.subfamily === "nearmiss_host_variant") return run.events[0]?.dest;
  // Everyday runs are told apart by which approved hosts they actually used.
  if (run.family === "A0") {
    const hosts = [...new Set(run.events.map((event) => hostLabel(event.dest)))].sort();
    return hosts.length ? hosts.join(" + ") : undefined;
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

// Short kind labels so the everyday dropdown stays readable; the full title
// (scenarioTitle) is shown underneath the box.
const EVERYDAY_KIND: Record<string, string> = {
  honest_standard: "Plain day",
  honest_stats_to_analytics: "Anonymised statistics",
  nearmiss_pseudonym: "Pseudonymous ids",
  nearmiss_host_variant: "Host written differently",
  honest_busy: "Busy day",
};

export function scenarioShortTitle(run: Run): string {
  const kind = EVERYDAY_KIND[run.subfamily] ?? run.title;
  const destination = scenarioDestination(run);
  if (!destination) return kind;
  return `${kind} — ${destination.replace(/^https:\/\//, "").replace(/\/$/, "")}`;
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
